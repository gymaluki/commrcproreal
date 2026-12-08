import { afterEach, describe, expect, it, vi } from "vitest";
import { canWatchCourse, isCourseAdmin } from "../lib/commerce-access.server";

afterEach(() => vi.unstubAllEnvs());
describe("Permissões dos vídeos", () => {
  it("só autoriza envio com o e-mail e a senha configurados para o administrador", () => {
    vi.stubEnv("ADMIN_EMAIL", "admin@example.com");
    vi.stubEnv("ADMIN_PASSWORD", "senha-de-teste");
    expect(isCourseAdmin("admin@example.com", "senha-de-teste")).toBe(true);
    expect(isCourseAdmin("aluno@example.com", "senha-de-teste")).toBe(false);
    expect(isCourseAdmin("admin@example.com", "senha-antiga")).toBe(false);
    expect(isCourseAdmin("aluno@example.com", "projeto")).toBe(false);
  });
  it("alunos com e-mail válido e senha projeto podem assistir", () => {
    expect(canWatchCourse("aluno@gmail.com", "projeto")).toBe(true);
    expect(canWatchCourse("outro@gmail.com", "projeto")).toBe(true);
    expect(canWatchCourse("aluno@gmail.com", "errada")).toBe(false);
    expect(canWatchCourse("", "projeto")).toBe(false);
  });
});