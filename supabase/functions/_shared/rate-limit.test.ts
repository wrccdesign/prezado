import { assertEquals, assertStringIncludes } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  ADMIN_PLAN, BURST_LIMIT_PER_HOUR, UNLIMITED, burstLimitMessage, checkRateLimit, countNoun, monthlyLimitMessage,
} from "./rate-limit.ts";

/** Cliente falso: só o suficiente para checkRateLimit. */
function fakeClient(opts: { admin: boolean; plan: string; usedMonth: number; usedHour: number; counts?: Record<string, number>; countErrorAction?: string; insertError?: boolean; trialError?: boolean; trialUsed?: boolean }) {
  const inserts: Array<Record<string, unknown>> = [];
  const rpcs: Array<{ name: string; args: Record<string, unknown> }> = [];
  let trialStarted = false;
  const client = {
    inserts,
    rpcs,
    rpc: async (name: string, args: Record<string, unknown>) => {
      rpcs.push({ name, args });
      if (name === "start_trial_if_eligible") {
        if (opts.trialError) return { data: null, error: { message: "failed" } };
        trialStarted = opts.plan === "free" && !opts.trialUsed;
        return { data: trialStarted, error: null };
      }
      return { data: trialStarted ? "profissional" : opts.plan, error: null };
    },
    from(table: string) {
      if (table === "user_roles") {
        const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: opts.admin ? { role: "admin" } : null, error: null }) };
        return q;
      }
      // usage_tracking
      let byAction = false;
      let action = "";
      const q: any = {
        insert: async (row: Record<string, unknown>) => { inserts.push(row); return { error: opts.insertError ? { message: "failed" } : null }; },
        select: () => q,
        eq: (col: string, value: string) => { if (col === "action") { byAction = true; action = value; } return q; },
        lt: () => q,
        gte: () => q,
        then: (res: (v: unknown) => void) => res({ count: byAction ? opts.counts?.[action] ?? opts.usedMonth : opts.usedHour, error: opts.countErrorAction === action ? { message: "failed" } : null }),
      };
      return q;
    },
  };
  return client;
}

Deno.test("admin passa sem cota e sem trava de rajada, e o uso é registrado com a mesma action", async () => {
  const c = fakeClient({ admin: true, plan: "free", usedMonth: 999, usedHour: BURST_LIMIT_PER_HOUR + 10 });
  const r = await checkRateLimit("u1", "peticao", "", "", "live", { client: c });
  assertEquals(r.allowed, true);
  assertEquals(r.plan, ADMIN_PLAN);
  assertEquals(r.limit, UNLIMITED);
  assertEquals(c.inserts, [{ user_id: "u1", action: "peticao" }]);
});

Deno.test("conta gratuita com teste já usado continua barrada em petição (limite 0)", async () => {
  const c = fakeClient({ admin: false, plan: "free", usedMonth: 0, usedHour: 0, trialUsed: true });
  const r = await checkRateLimit("u2", "peticao", "", "", "live", { client: c });
  assertEquals(r.allowed, false);
  assertEquals(r.limit, 0);
  assertEquals(c.inserts.length, 0);
});

Deno.test("não-admin no free, com o teste já usado e 1 diagnóstico no mês, é barrado", async () => {
  const c = fakeClient({ admin: false, plan: "free", usedMonth: 1, usedHour: 1, trialUsed: true });
  const r = await checkRateLimit("u3", "diagnostico", "", "", "live", { client: c });
  assertEquals(r.allowed, false);
  assertEquals(r.limit, 1);
});

Deno.test("não-admin continua sujeito à trava de rajada", async () => {
  const c = fakeClient({ admin: false, plan: "escritorio", usedMonth: 0, usedHour: BURST_LIMIT_PER_HOUR });
  const r = await checkRateLimit("u4", "chat", "", "", "live", { client: c });
  assertEquals(r.burstLimited, true);
});

Deno.test("singular e plural", () => {
  assertEquals(countNoun("diagnostico", 1), "1 diagnóstico");
  assertEquals(countNoun("diagnostico", 2), "2 diagnósticos");
  assertEquals(countNoun("analise", 1), "1 análise");
  assertEquals(countNoun("search", 20), "20 buscas");
  assertEquals(countNoun("documento", 1), "1 leitura de documento");
});

Deno.test("mensagem mensal: concordância, sem travessão e sem /planos", () => {
  const m = monthlyLimitMessage("diagnostico", 1, "free");
  assertStringIncludes(m, "Você usou seu 1 diagnóstico deste mês");
  assertStringIncludes(m, "O plano Profissional libera 60 diagnósticos por mês.");
  assertEquals(m.includes("—"), false);
  assertEquals(m.includes("/planos"), false);
  assertStringIncludes(monthlyLimitMessage("analise", 3, "free"), "Você usou suas 3 análises");
  assertEquals(monthlyLimitMessage("peticao", 0, "free").includes("/planos"), false);
});

Deno.test("mensagem de rajada sem travessão", () => {
  assertEquals(burstLimitMessage().includes("—"), false);
});

const refinementOptions = { skipMeteringFor: () => true, freeRoundsPerUse: () => 5 };

Deno.test("refinamento sem análise debitada consome uma análise, mesmo com rodada enviada pelo cliente", async () => {
  const c = fakeClient({ admin: false, plan: "profissional", usedMonth: 0, usedHour: 0 });
  const r = await checkRateLimit("u1", "analise", "", "", "live", { ...refinementOptions, client: c });
  assertEquals(r.metered, true);
  assertEquals(c.inserts, [{ user_id: "u1", action: "analise" }]);
});

Deno.test("análise debitada permite os cinco refinamentos incluídos do Profissional", async () => {
  const c = fakeClient({ admin: false, plan: "profissional", usedMonth: 1, usedHour: 1, counts: { analise: 1, analise_refino: 4 } });
  const r = await checkRateLimit("u1", "analise", "", "", "live", { ...refinementOptions, client: c });
  assertEquals(r.allowed, true);
  assertEquals(r.metered, false);
  assertEquals(c.inserts, [{ user_id: "u1", action: "analise_refino" }]);
});

Deno.test("refinamentos esgotados não contornam a cota mensal", async () => {
  const c = fakeClient({ admin: false, plan: "profissional", usedMonth: 40, usedHour: 1, counts: { analise: 40, analise_refino: 200 } });
  const r = await checkRateLimit("u1", "analise", "", "", "live", { ...refinementOptions, client: c });
  assertEquals(r.allowed, false);
  assertEquals(c.inserts.length, 0);
});

Deno.test("falha ao contar ou registrar refinamentos nunca libera trabalho gratuito", async () => {
  for (const failure of [{ countErrorAction: "analise_refino" }, { insertError: true }]) {
    const c = fakeClient({ admin: false, plan: "profissional", usedMonth: 1, usedHour: 1, counts: { analise: 1, analise_refino: 0 }, ...failure });
    let rejected = false;
    try { await checkRateLimit("u1", "analise", "", "", "live", { ...refinementOptions, client: c }); }
    catch { rejected = true; }
    assertEquals(rejected, true);
  }
});

Deno.test("primeira Análise de conta gratuita inicia o teste e já usa a cota do Profissional", async () => {
  const c = fakeClient({ admin: false, plan: "free", usedMonth: 3, usedHour: 0 });
  const r = await checkRateLimit("u20", "analise", "", "", "live", { client: c });
  assertEquals(c.rpcs[0], { name: "start_trial_if_eligible", args: { p_user_id: "u20", p_env: "live" } });
  assertEquals(r.plan, "profissional");
  assertEquals(r.allowed, true);
});

Deno.test("Diagnóstico também inicia o teste", async () => {
  const c = fakeClient({ admin: false, plan: "free", usedMonth: 0, usedHour: 0 });
  await checkRateLimit("u21", "diagnostico", "", "", "live", { client: c });
  assertEquals(c.rpcs.some((x) => x.name === "start_trial_if_eligible"), true);
});

Deno.test("Chat, busca e cálculo não iniciam o teste", async () => {
  for (const action of ["chat", "search", "calculo", "documento"]) {
    const c = fakeClient({ admin: false, plan: "free", usedMonth: 0, usedHour: 0 });
    await checkRateLimit("u22", action, "", "", "live", { client: c });
    assertEquals(c.rpcs.some((x) => x.name === "start_trial_if_eligible"), false, action);
  }
});

Deno.test("falha ao iniciar o teste mantém a conta no plano gratuito", async () => {
  const c = fakeClient({ admin: false, plan: "free", usedMonth: 3, usedHour: 0, trialError: true });
  const r = await checkRateLimit("u23", "analise", "", "", "live", { client: c });
  assertEquals(r.plan, "free");
  assertEquals(r.allowed, false);
});

Deno.test("primeira Petição inicia o teste e permite gerar com a cota do Profissional", async () => {
  const c = fakeClient({ admin: false, plan: "free", usedMonth: 0, usedHour: 0 });
  const r = await checkRateLimit("u24", "peticao", "", "", "live", { client: c });
  assertEquals(c.rpcs[0], { name: "start_trial_if_eligible", args: { p_user_id: "u24", p_env: "live" } });
  assertEquals(r.plan, "profissional");
  assertEquals(r.allowed, true);
  assertEquals(r.limit, 60);
  assertEquals(c.inserts, [{ user_id: "u24", action: "peticao" }]);
});

Deno.test("primeira etapa de IA da Petição inicia o teste sem debitar uma petição", async () => {
  const c = fakeClient({ admin: false, plan: "free", usedMonth: 0, usedHour: 0 });
  const r = await checkRateLimit("u25", "peticao_preview", "", "", "live", { client: c });
  assertEquals(c.rpcs[0].name, "start_trial_if_eligible");
  assertEquals(r.plan, "profissional");
  assertEquals(r.allowed, true);
  assertEquals(c.inserts, [{ user_id: "u25", action: "peticao_preview" }]);
});

Deno.test("falha ao iniciar teste não libera Petição para conta gratuita", async () => {
  const c = fakeClient({ admin: false, plan: "free", usedMonth: 0, usedHour: 0, trialError: true });
  const r = await checkRateLimit("u26", "peticao", "", "", "live", { client: c });
  assertEquals(r.plan, "free");
  assertEquals(r.allowed, false);
  assertEquals(c.inserts.length, 0);
});

Deno.test("conta comum vinda de endereço de teste usa plano e teste de produção", async () => {
  const c = fakeClient({ admin: false, plan: "free", usedMonth: 0, usedHour: 0 });
  await checkRateLimit("u30", "diagnostico", "", "", "sandbox", { client: c });
  assertEquals(c.rpcs[0], { name: "start_trial_if_eligible", args: { p_user_id: "u30", p_env: "live" } });
  assertEquals(c.rpcs[1], { name: "get_user_plan", args: { p_user_id: "u30", p_env: "live" } });
});

Deno.test("consulta à legislação não debita cota mensal, registra o uso e respeita a trava por hora", async () => {
  const livre = fakeClient({ admin: false, plan: "free", usedMonth: 999, usedHour: 0, trialUsed: true });
  const r = await checkRateLimit("u9", "legislacao", "", "", "live", { client: livre });
  assertEquals(r.allowed, true);
  assertEquals(r.limit, UNLIMITED);
  assertEquals(livre.inserts, [{ user_id: "u9", action: "legislacao" }]);
  assertEquals(livre.rpcs.some((c) => c.name === "start_trial_if_eligible"), false);

  const rajada = fakeClient({ admin: false, plan: "profissional", usedMonth: 0, usedHour: BURST_LIMIT_PER_HOUR });
  const b = await checkRateLimit("u9", "legislacao", "", "", "live", { client: rajada });
  assertEquals(b.allowed, false);
  assertEquals(b.burstLimited, true);
  assertEquals(rajada.inserts.length, 0);
});
