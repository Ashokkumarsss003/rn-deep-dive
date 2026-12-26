import SQLite from "react-native-sqlite-storage"
import { CREATE_TABLES } from "./schema"
import { printLogs } from "../utils/HealperFunc";
import { migrateDatabase } from "./migrations";

SQLite.enablePromise(true);

let db: SQLite.SQLiteDatabase | null = null;

export const initDatabase = async () => {
    if (db) {
        return db;
    }
    db = await SQLite.openDatabase({
        name: "MyLib.db",
        location: "default"
    })
    await db.executeSql('PRAGMA foreign_keys = ON');
    for (const query of CREATE_TABLES) {
        await db.executeSql(query);
    }
    
    await migrateDatabase(db);
    printLogs('Database initialized successfully');
    return db;
}


export const getDataBase = async () => {
    if (!db) {
        return initDatabase()
    }
    return db;
}