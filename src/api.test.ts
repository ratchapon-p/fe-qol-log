import { afterEach, describe, expect, test, vi } from "vitest";
import { ApiError, request } from "./api";

const respond = (status: number, body: string) => vi.fn().mockResolvedValue(new Response(body, { status }));
afterEach(() => vi.unstubAllGlobals());

describe("request", () => {
    test("คืน data และส่ง body เป็น JSON", async () => {
        const fetchMock = respond(200, '{"data":{"a":1}}');
        vi.stubGlobal("fetch", fetchMock);
        await expect(request("/auth/login", { method: "POST", body: { token: "t" } })).resolves.toEqual({ a: 1 });
        expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: "POST", body: '{"token":"t"}' });
    });

    test("error ของ backend / ตอบไม่ใช่ JSON / ต่อไม่ได้", async () => {
        vi.stubGlobal("fetch", respond(401, '{"code":"INVALID_LOGIN_TOKEN"}'));
        await expect(request("/x")).rejects.toMatchObject(new ApiError(401, "INVALID_LOGIN_TOKEN"));
        vi.stubGlobal("fetch", respond(502, ""));
        await expect(request("/x")).rejects.toMatchObject({ status: 502, code: "NETWORK" });
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fail")));
        await expect(request("/x")).rejects.toMatchObject({ status: 0, code: "NETWORK" });
    });
});
