import app from "./app.js";
import logger from './utils/logger.js';
import cron from "node-cron"
import { DevServer } from "./config/dbconfig.js";
import { loadFaissFromDB } from "./services/faiss.js";

const PORT = process.env.PORT || 4000;
let flag = false
let mongoUrl  = DevServer.url

let loggingFunctinon = async () => {
  console.log("\n")
  logger.info(`Successfully Connected to MongoDb : ${mongoUrl}`)
  logger.info(`Server is running on port ${PORT}`)
  await loadFaissFromDB();
}

export function listen(){

  app.listen(PORT,loggingFunctinon() ); 
  flag = true

}

cron.schedule('*/5 * * * *', async () => {
  if(flag) loggingFunctinon()
});