import * as userService from "../services/users.services.ts";
import logger from "../lib/logger.ts";

export async function singupUserController({body}:{body:any}){
    try{
        const result = await userService.singupUserService({body})
        return {
          status:200,
          data:result
        };
    }catch(error:any){
        logger.error(error,"singnupUserController");
        return {
          status:500,
          message:error?.message||"Internal Server Error"
        }
    }
}
