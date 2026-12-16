import {cert,initializeApp,getApps} from "firebase-admin";
import {getAuth} from "firebase-admin/auth"
import dotenv from "dotenv";
dotenv.config();


export const app = getApps()[0] ?? initializeApp({
    credential:cert({
        projectId:process.env.FIREBASE_PROJECT_ID,
        clientEmail:process.env.FIREBASE_CLIENT_EMAIL,
        privateKey:process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g,"\n")
    })
})

const firebaseAuth = getAuth(app);

export default firebaseAuth;
// Why getApps()?

// When Nodemon restarts your server, 
// we don't want Firebase to be initialized multiple times in the same process.