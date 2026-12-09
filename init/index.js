const path = require("path")
if (process.env.NODE_ENV !== "production") {
    require("dotenv").config({ path: path.join(__dirname, "../.env") })
}
const dns = require("dns")
if (dns.getServers().includes("127.0.0.1")) {
    dns.setServers(["8.8.8.8", "1.1.1.1"])
}

const mongoose = require("mongoose")
const initData = require("./data.js")
const Listing= require("../models/listing.js")
const User = require("../models/user.js")

const MONGO_URL = process.env.MONGO_URL

main()
.then(()=>{
    console.log("connected to DB")
})
.catch((err)=>{console.log(err)

})


async function main(){
    await mongoose.connect(MONGO_URL)
}

const initDB = async () => {
    await Listing.deleteMany({})
    console.log("deletion successful")
    const defaultOwner = await User.findOne({})
    initData.data = initData.data.map((obj) => ({
        ...obj,
        ...(defaultOwner ? { owner: defaultOwner._id } : {}),
    }))
    await Listing.insertMany(initData.data)
    console.log("data was initialized")
}
initDB()