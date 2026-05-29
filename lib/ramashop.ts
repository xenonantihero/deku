// API Client untuk Ramashop.my.id
import type { DepositResponse, DepositStatusResponse } from "./types";

const BASE_URL = "https://ramashop.my.id/api/public";

function getHeaders() {
  const apiKey = process.env.RAMASHOP_API_KEY;
  if (!apiKey) {
    throw new Error("RAMASHOP_API_KEY tidak ditemukan di environment variables");
  }
  return {
    "X-API-Key": apiKey,
    "Content-Type": "application/json",
  };
}

// Cek saldo akun Ramashop
export async function checkBalance(): Promise<number> {
  const response = await fetch(`${BASE_URL}/balance`, {
    headers: getHeaders(),
  });
  const data = await response.json();
  if (!data.success) throw new Error("Gagal cek saldo");
  return data.data.balance;
}

// Buat QRIS deposit
export async function createDeposit(amount: number): Promise<DepositResponse> {
  const response = await fetch(`${BASE_URL}/deposit/create`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ amount, method: "qris" }),
  });
  const data = await response.json();
  if (!data.success) throw new Error(data.message || "Gagal buat deposit");
  return data.data;
}

// Cek status deposit
export async function checkDepositStatus(depositId: string): Promise<DepositStatusResponse> {
  const response = await fetch(`${BASE_URL}/deposit/status/${depositId}`, {
    headers: getHeaders(),
  });
  const data = await response.json();

  if (!data || data.status === false) {
    throw new Error("Response tidak valid dari Ramashop: " + JSON.stringify(data));
  }

  return data.data;
}
