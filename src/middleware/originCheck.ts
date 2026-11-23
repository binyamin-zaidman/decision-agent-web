import { NextFunction, Request, Response } from "express";
import { config } from "../config";

export const originCheck = (req:Request, res:Response, next:NextFunction) => {

    if (req.method === "GET"|| req.method === "HEAD"||req.method === "OPTIONS") {
        next();
        return;
    }
    const origin = req.get("origin");
    if(origin && origin !== "null"){
        if(origin === config.APP_ORIGIN){
            next();
            return;
        }
        res.status(403).send("Forbidden");
        return;
    }
    const referer = req.get("referer");
    if(!referer){
        res.status(403).send("Forbidden");
        return;
    }
    try{
        if(new URL(referer).origin === config.APP_ORIGIN){
            next();
            return;
        }
    }catch{}
    res.status(403).send("Forbidden");
   
}