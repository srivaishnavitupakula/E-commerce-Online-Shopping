const Product = require("../models/product");
const fs = require("fs");
const path = require("path");

const normalizePath = (p) => (p ? p.replace(/\\/g, "/") : p);

const toStoredPath = (file) => {
  // multer-s3 provides `location` (full URL). For local disk, use workspace-relative path `uploads/products/...`
  if (!file) return null;
  if (file.location) return file.location;
  // file.path may be absolute; make it relative to project root
  const rel = path.relative(process.cwd(), file.path);
  return rel.replace(/\\/g, "/");
};

const ensureUploadDir = () => {
  const uploadDir = path.join(process.cwd(), "uploads", "products");
  try {
    fs.mkdirSync(uploadDir, { recursive: true });
  } catch (e) {
    console.error("could not create upload dir", e);
  }
  return uploadDir;
};

const saveBase64Image = async (dataUri) => {
  // dataUri like: data:image/png;base64,AAA...
  const matches = dataUri.match(/^data:(image\/(png|jpeg|jpg|gif));base64,(.+)$/);
  if (!matches) throw new Error("Invalid base64 image data");
  const mime = matches[1];
  const ext = matches[2] === "jpeg" ? "jpg" : matches[2];
  const base64 = matches[3];
  const buffer = Buffer.from(base64, "base64");
  const uploadDir = ensureUploadDir();
  const filename = `${Date.now()}-${Math.round(Math.random()*1e6)}.${ext}`;
  const filePath = path.join(uploadDir, filename);
  await fs.promises.writeFile(filePath, buffer);
  return path.relative(process.cwd(), filePath).replace(/\\/g, "/");
};

const saveRemoteImage = (initialUrl, maxRedirects = 5) => {
  const fetchUrl = (url, redirectsLeft) => {
    return new Promise((resolve, reject) => {
      try {
        const uploadDir = ensureUploadDir();
        const parsed = new URL(url);
        const httpLib = parsed.protocol === "https:" ? require("https") : require("http");
        const extMatch = path.extname(parsed.pathname) || ".jpg";
        const filename = `${Date.now()}-${Math.round(Math.random() * 1e6)}${extMatch}`;
        const filePath = path.join(uploadDir, filename);

        const req = httpLib.get(url, { headers: { "User-Agent": "Node.js" }, timeout: 15000 }, (res) => {
          // follow redirects
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            if (redirectsLeft <= 0) return reject(new Error("Too many redirects when fetching image"));
            // resolve relative redirects
            const loc = new URL(res.headers.location, url).toString();
            return resolve(fetchUrl(loc, redirectsLeft - 1));
          }

          if (res.statusCode >= 400) return reject(new Error(`Failed to fetch image, status ${res.statusCode}`));

          const fileStream = fs.createWriteStream(filePath);
          res.pipe(fileStream);
          fileStream.on("finish", () => {
            fileStream.close();
            resolve(path.relative(process.cwd(), filePath).replace(/\\/g, "/"));
          });
          fileStream.on("error", (err) => reject(err));
        });

        req.on("error", (err) => reject(err));
        req.on("timeout", () => {
          req.destroy(new Error("Request timed out while fetching image"));
        });
      } catch (e) {
        reject(e);
      }
    });
  };

  return fetchUrl(initialUrl, maxRedirects);
};

// List (public)
exports.list = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Detail (public)
exports.get = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Create (seller)
exports.create = async (req, res) => {
  try {
    const { name, price, description, image } = req.body;
    const ownerId = req.user && req.user._id ? req.user._id : null;
    if (!ownerId) return res.status(401).json({ message: "Unauthorized" });

    // determine image source: multer file, base64 string, or remote URL, or existing path
    let storedImage = null;
    let imageSource = null;
    if (req.file) {
      imageSource = 'multipart-file';
      storedImage = toStoredPath(req.file);
    } else if (image) {
      // image may be data URI or remote URL or an uploads path
      if (image.startsWith("data:image/")) {
        imageSource = 'data-uri';
        storedImage = await saveBase64Image(image);
      } else if (image.startsWith("http://") || image.startsWith("https://")) {
        imageSource = 'remote-url';
        storedImage = await saveRemoteImage(image);
      } else {
        imageSource = 'existing-path';
        // assume already a stored path like uploads/products/...
        storedImage = image;
      }
    }

    console.log('[productController.create] imageSource:', imageSource, 'storedImage:', storedImage);

    const product = await Product.create({
      name,
      price,
      description,
      image: storedImage,
      owner: ownerId,
    });
    const productObj = product.toObject();
    productObj.image = asPublicUrl(req, productObj.image);
    res.status(201).json({ message: "Product created", product: productObj });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update (seller + owner)
exports.update = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    // allow admins, or owner sellers only
    const isAdmin = req.user && req.user.roles && req.user.roles.includes("admin");
    const isOwner = req.user && product.owner && product.owner.toString() === req.user._id.toString();
    if (!isAdmin && !isOwner) return res.status(403).json({ message: "Forbidden: not owner" });

    const updateData = { ...req.body };
    console.log('[productController.update] incoming body:', req.body);
    console.log('[productController.update] incoming file:', !!req.file);
    // handle single image (file or string) updates
    let imageSourceUpdate = null;
    let storedImageUpdate = null;
    if (req.file) {
      imageSourceUpdate = 'multipart-file';
      updateData.image = toStoredPath(req.file);
      storedImageUpdate = updateData.image;
      // delete previous local image if present and not a remote URL
      if (product.image && !product.image.startsWith("http")) {
        const prev = path.isAbsolute(product.image) ? product.image : path.join(process.cwd(), product.image);
        fs.unlink(prev, (e) => { if (e) console.error("unlink prev image error:", e); });
      }
    } else if (req.body.image) {
      const newImg = req.body.image;
      if (newImg.startsWith("data:image/")) {
        imageSourceUpdate = 'data-uri';
        updateData.image = await saveBase64Image(newImg);
      } else if (newImg.startsWith("http://") || newImg.startsWith("https://")) {
        imageSourceUpdate = 'remote-url';
        updateData.image = await saveRemoteImage(newImg);
      } else {
        imageSourceUpdate = 'existing-path';
        updateData.image = newImg;
      }
      storedImageUpdate = updateData.image;
      if (product.image && !product.image.startsWith("http")) {
        const prev = path.isAbsolute(product.image) ? product.image : path.join(process.cwd(), product.image);
        fs.unlink(prev, (e) => { if (e) console.error("unlink prev image error:", e); });
      }
    }

    if (imageSourceUpdate || storedImageUpdate) console.log('[productController.update] imageSource:', imageSourceUpdate, 'storedImage:', storedImageUpdate);

    console.log('[productController.update] updateData to apply:', updateData);
    const updated = await Product.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    console.log('[productController.update] updated doc:', updated);
    const updatedObj = updated ? updated.toObject() : updated;
    if (updatedObj) updatedObj.image = asPublicUrl(req, updatedObj.image);
    res.json({ message: "Product updated", product: updatedObj });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Remove (seller+owner or admin)
exports.remove = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const isAdmin = req.user && req.user.roles && req.user.roles.includes("admin");
    const isOwner = req.user && product.owner && product.owner.toString() === req.user._id.toString();
    if (!isAdmin && !isOwner) return res.status(403).json({ message: "Forbidden: not owner" });

    // delete product document
    await Product.findByIdAndDelete(req.params.id);

    // delete single image from disk (best-effort). Skip remote URLs.
    if (product.image && typeof product.image === "string") {
      try {
        if (!(product.image.startsWith("http://") || product.image.startsWith("https://"))) {
          const p = path.isAbsolute(product.image) ? product.image : path.join(process.cwd(), product.image);
          fs.unlink(p, (err) => { if (err) console.error("unlink error:", err); });
        }
      } catch (e) {
        console.error("error deleting image", e);
      }
    }

    res.json({ message: "Product deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const asPublicUrl = (req, p) => {
  if (!p) return p;
  if (p.startsWith("http://") || p.startsWith("https://")) return p;
  // remove leading slashes
  const clean = p.replace(/^\/+/, "");
  return `${req.protocol}://${req.get("host")}/${clean}`;
};