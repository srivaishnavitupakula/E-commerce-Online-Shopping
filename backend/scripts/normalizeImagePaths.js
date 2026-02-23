require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/product');

async function main(){
  if(!process.env.MONGO_URI){
    console.error('MONGO_URI not set in env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to DB');

  const products = await Product.find({}).lean();
  console.log('Found', products.length, 'products');

  let changed = 0;
  for(const p of products){
    if(p.image && typeof p.image === 'string' && p.image.includes('\\')){
      const newPath = p.image.replace(/\\\\/g, '/');
      await Product.updateOne({ _id: p._id }, { $set: { image: newPath } });
      console.log('Updated', p._id.toString(), '->', newPath);
      changed++;
    }
  }

  console.log('Done. Updated', changed, 'documents');
  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });
