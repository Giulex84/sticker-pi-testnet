const assert = require('node:assert/strict');
const http = require('node:http');
const {createRequire} = require('node:module');
const Pi = require('pi-backend').default;
const fromPi = createRequire(require.resolve('pi-backend'));
const Stellar = fromPi('stellar-sdk');
const sender = Stellar.Keypair.fromRawEd25519Seed(Buffer.alloc(32, 1));
const receiver = Stellar.Keypair.fromRawEd25519Seed(Buffer.alloc(32, 2));
const network = 'Pi Testnet';
const payment = {identifier:'synthetic-payment-01', user_uid:'fixture-user', amount:0.01,
  from_address:sender.publicKey(), to_address:receiver.publicKey(), network, direction:'app_to_user', status:{}};
const requests = [];
let envelope, linked, failNext = false;
const server = http.createServer(async (req,res)=>{
  let body=''; for await(const part of req) body+=part;
  const path = new URL(req.url,'http://127.0.0.1').pathname;
  requests.push([req.method,path]);
  res.setHeader('Date','Fri, 01 Jan 2027 00:00:00 GMT');
  res.setHeader('Content-Type','application/json');
  const reply=(value,status=200)=>{res.statusCode=status;res.end(JSON.stringify(value));};
  if(path.startsWith('/v2/')) {
    assert.equal(req.headers.authorization,'Key synthetic-key');
    if(failNext){failNext=false;return reply({error:'fixture rejection'},503);}
    if(path==='/v2/payments' && req.method==='POST'){
      assert.deepEqual(JSON.parse(body),{payment:{amount:.01,memo:'fixture reward',metadata:{purpose:'fixture'},uid:'fixture-user'}});
      return reply(payment);
    }
    if(path==='/v2/payments/'+payment.identifier+'/complete'){
      assert.equal(JSON.parse(body).txid,linked);
      return reply({...payment,status:{developer_completed:true,transaction_verified:true},transaction:{txid:linked}});
    }
    if(path==='/v2/payments/'+payment.identifier)
      return reply({...payment,...(linked?{transaction:{txid:linked}}:{})});
  }
  if(path==='/accounts/'+sender.publicKey())return reply({id:sender.publicKey(),account_id:sender.publicKey(),sequence:'42',balances:[],_links:{}});
  if(path==='/fee_stats')return reply({last_ledger_base_fee:'100'});
  if(path==='/transactions' && req.method==='POST'){
    assert.equal(req.headers.authorization,undefined);
    assert.equal(envelope,undefined,'must submit only once');
    envelope = new URLSearchParams(body).get('tx');
    const tx = Stellar.TransactionBuilder.fromXDR(envelope,network);
    assert.equal(tx.source,sender.publicKey()); assert.equal(tx.sequence,'43');
    assert.equal(tx.fee,'100'); assert.equal(tx.memo.value.toString(),payment.identifier);
    assert.equal(tx.operations.length,1); assert.equal(tx.operations[0].destination,receiver.publicKey());
    assert.equal(tx.operations[0].amount,'0.0100000'); assert.ok(tx.operations[0].asset.isNative());
    assert.ok(sender.verify(tx.hash(),tx.signatures[0].signature()));
    linked=tx.hash().toString('hex'); return reply({id:linked});
  }
  if(path==='/.well-known/stellar.toml'){
    res.setHeader('Content-Type','text/plain');return res.end('NETWORK_PASSPHRASE = "Pi Testnet"\n[[CURRENCIES]]\ncode = "PI"\n');
  }
  if(path==='/')return reply({});
  return reply({error:'unexpected fixture route'},404);
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
    const host='127.0.0.1:'+server.address().port, base='http://'+host;
    // Fixed time bounds for reproducible signed-envelope comparison; all HTTP is local.
    const realHorizon=new Stellar.Server(base,{allowHttp:true});
    const pi = new Pi('synthetic-key',sender.secret(),{baseUrl:base});
    pi.getHorizonClient=n=>{assert.equal(n,network);pi.NETWORK_PASSPHRASE=n;return realHorizon;};
    const id=await pi.createPayment({amount:.01,memo:'fixture reward',metadata:{purpose:'fixture'},uid:'fixture-user'});
    assert.equal(id,payment.identifier);
    failNext=true;await assert.rejects(pi.getPayment(id),e=>e.response?.status===503);
    assert.equal((await pi.getPayment(id)).identifier,id);
    const txid=await pi.submitPayment(id); assert.equal(txid,linked);
    await assert.rejects(pi.submitPayment(id),/already has a linked txid/);
    const completed=await pi.completePayment(id,txid);assert.equal(completed.status.developer_completed,true);
    const parsed=await Stellar.StellarTomlResolver.resolve(host,{allowHttp:true,timeout:0});
    assert.equal(parsed.NETWORK_PASSPHRASE,network);assert.equal(parsed.CURRENCIES[0].code,'PI');
    assert.equal(requests.filter(x=>x[1]==='/transactions').length,1);
    console.log('PASS SDK transport: Pi API headers, 503 response, Horizon account/fee, signed synthetic XDR, replay rejection, completion, TOML');
    // Independent deterministic signature, unaffected by wall clock or network response timing.
    const fixed=new Stellar.TransactionBuilder(new Stellar.Account(sender.publicKey(),'42'),{
      fee:'100',networkPassphrase:network,timebounds:{minTime:0,maxTime:1798761780}})
      .addOperation(Stellar.Operation.payment({destination:receiver.publicKey(),asset:Stellar.Asset.native(),amount:'0.01'}))
      .addMemo(Stellar.Memo.text(payment.identifier)).build();
    fixed.sign(sender);
    assert.equal(fixed.hash().toString('hex'),'4b0258a936438197ec787f0f343102bf1dc22922862dccd4b4b9671bbb5821b2');
    assert.equal(fixed.toEnvelope().toXDR('base64'),'AAAAAgAAAACKiOPddAnxlf1S2y08ul1yymcJvx2UEhvzdIgBtA9vXAAAAGQAAAAAAAAAKwAAAAEAAAAAAAAAAAAAAABrNu00AAAAAQAAABRzeW50aGV0aWMtcGF5bWVudC0wMQAAAAEAAAAAAAAAAQAAAACBOXcOqH0XX1ajVGbDTH7My42KkbTuN6Jd9g9bj8mzlAAAAAAAAAAAAAGGoAAAAAAAAAABtA9vXAAAAEC8e4Lx/9nkK5N2A7xNslqbNLbTiJr6tpTtiQxFiZIwYcbvNIbqcRundWESAB8DqmNgd5qqFFjG5MDVhzM5XacG');
    console.log('PASS unchanged deterministic signed XDR and hash');
  } finally {server.closeAllConnections();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
