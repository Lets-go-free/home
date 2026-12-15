import vm from 'node:vm';
import assert from 'node:assert/strict';

// Reproduce ESM lexical scope without replacing the sandbox's native fetch.
// Only the two Alchemy control-plane RPCs are simulated here; each test's
// original provider fixture and assertions remain responsible for data calls.
export function runTlnEdgeMock(source, ctx) {
  const native = ctx.fetch;
  assert.equal(typeof native, 'function');
  ctx.URL = URL;
  const origin = new URL(ctx.Deno.env.get('SUPABASE_URL')).origin;
  ctx.fetch = async (input, init) => {
    const u = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
    if (u.origin === origin && u.pathname.startsWith('/rest/v1/rpc/')) {
      assert.equal(init.method, 'POST');
      assert.equal(init.headers.apikey, ctx.Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));
      assert.equal(init.headers.Authorization, `Bearer ${init.headers.apikey}`);
      const body = JSON.parse(init.body);
      if (u.pathname === '/rest/v1/rpc/wallettracking_alchemy_gate_1028') {
        assert.deepEqual(body, {});
        return Response.json({allowed:true});
      }
      if (u.pathname === '/rest/v1/rpc/wallettracking_alchemy_event_1028') {
        assert.ok(['success','temporary','rate-limit','monthly-limit','forbidden'].includes(body.p_event));
        return new Response(null,{status:204});
      }
      throw Error('Unexpected control-plane RPC');
    }
    return native(input,init);
  };
  return vm.runInNewContext('(function(){\n'+source+'\n})()',ctx);
}
