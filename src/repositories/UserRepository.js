import { getDatabase } from '../database/db';
import * as Crypto from 'expo-crypto';

export const UserRepository = {
  async checkIfUserExists() {
    const db = await getDatabase();
    const row = await db.getFirstAsync('SELECT COUNT(*) AS count FROM users');
    return (row?.count ?? 0) > 0;
  },

  async create(name, pin, question, answer) {
    const db = await getDatabase();
    const pinHash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      pin
    );
    const answerHash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      answer.toLowerCase()
    );
    await db.runAsync(
      'INSERT INTO users (name, pin, security_question, security_answer) VALUES (?, ?, ?, ?)',
      [name, pinHash, question, answerHash]
    );
    const row = await db.getFirstAsync('SELECT id, name FROM users ORDER BY id DESC LIMIT 1');
    return { id: row.id, name: row.name };
  },

  async find() {
    const db = await getDatabase();
    const row = await db.getFirstAsync('SELECT id, name FROM users LIMIT 1');
    if (!row) return null;
    return { id: row.id, name: row.name };
  },

  async verifyPin(pin) {
    const db = await getDatabase();
    const row = await db.getFirstAsync('SELECT * FROM users LIMIT 1');
    if (!row) throw new Error('No hay usuario registrado.');
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      pin
    );
    if (hash !== row.pin) throw new Error('PIN incorrecto.');
    return { id: row.id, name: row.name };
  },

  async getSecurityData() {
    const db = await getDatabase();
    const row = await db.getFirstAsync(
      'SELECT security_question, security_answer FROM users LIMIT 1'
    );
    if (!row) return null;
    return { question: row.security_question, answer: row.security_answer };
  },

  async verifyAnswer(answer) {
    const db = await getDatabase();
    const row = await db.getFirstAsync(
      'SELECT security_answer FROM users LIMIT 1'
    );
    if (!row) return false;
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      answer.toLowerCase()
    );
    return hash === row.security_answer;
  },

  async updatePin(newPin) {
    const db = await getDatabase();
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      newPin
    );
    await db.runAsync(
      'UPDATE users SET pin = ? WHERE id IN (SELECT id FROM users LIMIT 1)',
      [hash]
    );
  },
};
