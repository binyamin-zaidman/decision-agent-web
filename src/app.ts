import express from "express";
import nunjucks from "nunjucks";
import userRoute from "./routes/userRoute";

export function createApp() {
  const app = express();
  nunjucks.configure("src/views", { autoescape: true, express: app });
  app.set("view engine", "njk");
  app.use(express.urlencoded({ extended: false }));
  app.use(express.static("public"));
  app.use("/", userRoute);
  return app;
}