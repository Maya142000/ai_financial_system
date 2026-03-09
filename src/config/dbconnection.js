import mongoose from "mongoose";
import { DevServer } from './dbconfig.js';
import { listen } from '../server.js';
import logger from '../utils/logger.js';

const mongoUrl = DevServer.url

mongoose.connect(mongoUrl, {
    // useNewUrlParser:true,
    // useUnifiedTopology:true
}).then(() => {
    listen(mongoUrl)

}).catch((error) => {
    // console.log("No connection :",error.message);
    console.log("\n")
    logger.error(`Error Connecting to MongoDb : ${error.message}`)
    
})