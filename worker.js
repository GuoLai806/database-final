'use strict';
importScripts('vendor/sql-wasm.js','db.js','engine.js');
const ready=initSqlJs({locateFile:n=>new URL('vendor/'+n,self.location.href).href});
self.onmessage=async e=>{
 try {const SQL=await ready;self.postMessage({id:e.data.id,result:runCampus(SQL,e.data)})}
 catch(err){self.postMessage({id:e.data.id,error:String(err.message||err)})}
};
