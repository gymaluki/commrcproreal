import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

type Lesson = { id: string; completed: boolean };
type CourseModule = { id: string; lessons: Lesson[] };

function readSeed() {
  const html = readFileSync(`${process.cwd()}/public/commerce-pro.html`, "utf8");
  const seedFunction = html.match(/function seedData\(\)\{[\s\S]*?\n  \}/)?.[0];
  if (!seedFunction) throw new Error("Conteúdo inicial não encontrado");
  return runInNewContext(`(() => { ${seedFunction}; return seedData(); })()`, Object.create(null), {
    timeout: 1000,
  }) as { modules: CourseModule[] };
}

describe("Conteúdo inicial do Commerce Pro 2", () => {
  it("contém os 10 módulos confirmados para a nova versão", () => {
    expect(readSeed().modules).toHaveLength(10);
  });

  it("contém as 38 aulas confirmadas pelo usuário", () => {
    const lessons = readSeed().modules.flatMap((module) => module.lessons);
    expect(lessons).toHaveLength(38);
  });

  it("não marca aulas como concluídas no conteúdo compartilhado", () => {
    const lessons = readSeed().modules.flatMap((module) => module.lessons);
    expect(lessons.every((lesson) => lesson.completed === false)).toBe(true);
  });
});
