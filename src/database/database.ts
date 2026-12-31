
import SQLite from 'react-native-sqlite-storage';

SQLite.enablePromise(true);

const DATABASE_NAME = 'StudentDB.db';
let db: SQLite.SQLiteDatabase | null = null;

export const initDatabase = async () => {
    try {
        if (db) {
            return db;
        }
        db = await SQLite.openDatabase({
            name: DATABASE_NAME,
            location: "default"
        })

        console.log('SQLite database connected successfully');

        return db;
    } catch (error) {
        console.error('SQLite connection error:', error);
        throw error;
    }
};


export const getDataBase = async () => {
    if (!db) {
        return initDatabase()
    }
    return db;
}