import { describe, test, expect } from "@jest/globals";
import request from "supertest";


const BASE_URL = "http://localhost:3000";

describe("Верификация серверного API «СТО-КОНТРОЛЬ»", () => {
    test("GET /api/search — возвращает пустой массив при запросе короче 2 символов", async () => {
        const res = await request(BASE_URL).get("/api/search?q=а");
        expect(res.status).toBe(200);
        expect(res.body.results).toEqual([]);
    });

    test("GET /api/search — находит существующего клиента или автомобиль в БД", async () => {
        const res = await request(BASE_URL).get("/api/search?q=Camry");
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.results)).toBe(true);
        expect(res.body.results.length).toBeGreaterThan(0);
    });

    test("GET /dashboard — перенаправляет неавторизованного пользователя на /login", async () => {
        const res = await request(BASE_URL).get("/dashboard");
        expect([302, 307]).toContain(res.status);
        expect(res.headers.location).toBe("/login");
    });
});
