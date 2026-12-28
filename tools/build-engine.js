// Rebuilds barcode-engine.js: the zxing-wasm reader plus its .wasm as base64, so the page needs no other host.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),lib=path.join(root,'node_modules/zxing-wasm');
const js=fs.readFileSync(path.join(lib,'dist/iife/reader/index.js'),'utf8'),wasm=fs.readFileSync(path.join(lib,'dist/reader/zxing_reader.wasm')).toString('base64');
const license=fs.readFileSync(path.join(lib,'LICENSE'),'utf8').trim(),version=require(path.join(lib,'package.json')).version;
fs.writeFileSync(path.join(root,'barcode-engine.js'),`/* Built by tools/build-engine.js from zxing-wasm ${version}. Do not edit.\n${license}\nThe .wasm is built from zxing-cpp (Apache License 2.0), https://github.com/zxing-cpp/zxing-cpp */\n${js}\n;window.BARCODE_WASM="${wasm}";\n`);
