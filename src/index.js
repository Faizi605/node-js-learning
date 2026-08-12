import dotenv from 'dotenv'
import { app } from './app.js'
import { dbConnect } from './db/index.js'

dotenv.config({
  path: './.env'
})

dbConnect().then(
  app.listen(process.env.PORT, ()=>{
    console.log(`the server is running on port ${process.env.PORT}`)
  })
).catch(
  (err)=>{
    console.log(err, "db error");
    
  }
)




