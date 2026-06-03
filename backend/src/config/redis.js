import { createClient } from "redis";
///redis client sever configuration
///redis separate server is started in the background using homebrew

const redisClient = createClient({ url: process.env.REDIS_URL });

redisClient.on("error", (error) => {
  console.log("Redis error: "), error;
});

await redisClient.connect();
console.log("Redis Connected");

export default redisClient;
