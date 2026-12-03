(async () => {
  const $ = (id) => document.getElementById(id);
  const sessionResponse = await fetch('/api/session', { credentials:'same-origin' });
  const sessionData = await sessionResponse.json();
  if (!sessionData.authenticated || !sessionData.user) { window.location.replace('/login.html'); return; }
  const accountKey = sessionData.user.id;
  const STORAGE_KEY = `pennypath.${accountKey}.transactions.v2`;
  const BUDGET_KEY = `pennypath.${accountKey}.monthlyBudget.v2`;
  const GOAL_KEY = `pennypath.${accountKey}.savingsGoal.v2`;
  let transactions = readJSON(STORAGE_KEY, []);
  let monthlyBudget = Number(localStorage.getItem(BUDGET_KEY)) || 25000;
  let editingId = null;
  let toastTimer;

  function readJSON(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions)); }
  function money(value) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value || 0); }
  function dateLabel(value) { return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function monthKey(date) { return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`; }
  function escapeHTML(value='') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function showToast(message) { const el=$('toast'); el.textContent=message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2400); }
  function totals(items) { return items.reduce((a,t)=>{ a[t.type]+=Number(t.amount); return a; },{income:0,expense:0}); }
  function currentMonthItems() { const key=monthKey(new Date()); return transactions.filter(t=>t.date.slice(0,7)===key); }

  function render() {
    const sums=totals(transactions), balance=sums.income-sums.expense, rate=sums.income ? Math.max(0,Math.round((balance/sums.income)*100)) : 0;
    $('balanceValue').textContent=money(balance); $('incomeValue').textContent=money(sums.income); $('expenseValue').textContent=money(sums.expense); $('savingsRate').textContent=`${rate}%`;
    renderChart(); renderBudget(); renderTransactions(); renderGoal();
  }
  function renderChart() {
    const host=$('cashFlowChart'), now=new Date(), months=[];
    for(let i=5;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);months.push({key:monthKey(d),label:d.toLocaleDateString('en-IN',{month:'short'}),income:0,expense:0});}
    transactions.forEach(t=>{const m=months.find(x=>x.key===t.date.slice(0,7));if(m)m[t.type]+=Number(t.amount);});
    const max=Math.max(1,...months.flatMap(m=>[m.income,m.expense]));
    if(!transactions.length){host.innerHTML='<div class="chart-empty">Add transactions to see your cash flow.</div>';return;}
    host.innerHTML=months.map(m=>`<div class="chart-month"><div class="bar-pair"><div class="bar" title="Income: ${money(m.income)}" style="height:${Math.max(m.income?3:0,m.income/max*100)}%"></div><div class="bar expense" title="Expenses: ${money(m.expense)}" style="height:${Math.max(m.expense?3:0,m.expense/max*100)}%"></div></div><small>${m.label}</small></div>`).join('');
  }
  function renderBudget() {
    const items=currentMonthItems().filter(t=>t.type==='expense'), spent=items.reduce((s,t)=>s+Number(t.amount),0), pct=Math.min(100,spent/monthlyBudget*100);
    $('budgetSpent').textContent=money(spent); $('budgetLimit').textContent=money(monthlyBudget); $('budgetProgress').style.width=`${pct}%`;
    $('budgetNote').textContent=spent>monthlyBudget?`You're ${money(spent-monthlyBudget)} over this month's budget.`:`${money(Math.max(0,monthlyBudget-spent))} remaining in this month's budget.`;
    const categories={};items.forEach(t=>categories[t.category]=(categories[t.category]||0)+Number(t.amount));
    const rows=Object.entries(categories).sort((a,b)=>b[1]-a[1]).slice(0,4);
    $('budgetCategories').innerHTML=rows.length?rows.map(([name,value])=>`<div class="budget-row"><span>${escapeHTML(name)}</span><strong>${money(value)}</strong><div class="mini-track"><i style="width:${Math.min(100,value/monthlyBudget*100)}%"></i></div></div>`).join(''):'<p class="muted">Your expense categories will appear here.</p>';
  }
  function renderTransactions() {
    const query=$('transactionSearch').value.trim().toLowerCase(), type=$('typeFilter').value;
    const items=[...transactions].sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt-a.createdAt).filter(t=>(type==='all'||t.type===type)&&`${t.title} ${t.category} ${t.note||''}`.toLowerCase().includes(query));
    if(!items.length){$('transactionList').innerHTML=transactions.length?'<div class="empty-state"><strong>No matching transactions</strong><p>Try a different search or filter.</p></div>':'<div class="empty-state"><span>↗</span><strong>No transactions yet</strong><p>Add your first income or expense to get started.</p><button class="text-button" id="emptyAdd">＋ Add a transaction</button></div>';const btn=$('emptyAdd');if(btn)btn.addEventListener('click',openAdd);return;}
    $('transactionList').innerHTML=items.map(t=>`<div class="transaction-item"><div class="transaction-symbol ${t.type}">${t.type==='income'?'↙':'↗'}</div><div class="transaction-description"><strong>${escapeHTML(t.title)}</strong><small>${escapeHTML(t.category)} · ${dateLabel(t.date)}${t.note?` · ${escapeHTML(t.note)}`:''}</small></div><div class="transaction-amount ${t.type}">${t.type==='income'?'+':'−'}${money(t.amount)}</div><div class="transaction-actions"><button data-edit="${t.id}" aria-label="Edit ${escapeHTML(t.title)}" title="Edit">✎</button><button data-delete="${t.id}" aria-label="Delete ${escapeHTML(t.title)}" title="Delete">×</button></div></div>`).join('');
  }
  function openAdd() { editingId=null; $('transactionForm').reset(); $('modalTitle').textContent='Add transaction'; $('transactionDate').value=new Date().toISOString().slice(0,10); $('formError').textContent=''; $('transactionModal').showModal(); }
  function closeModal() { $('transactionModal').close(); }
  $('openTransaction').addEventListener('click',openAdd); $('emptyAdd')?.addEventListener('click',openAdd); $('closeModal').addEventListener('click',closeModal);
  $('transactionForm').addEventListener('submit',e=>{e.preventDefault();const amount=Number($('transactionAmount').value),date=$('transactionDate').value,title=$('transactionTitle').value.trim();if(!title||!date||!Number.isFinite(amount)||amount<=0){$('formError').textContent='Enter a description, valid date and amount greater than zero.';return;}
    const existing=transactions.find(t=>t.id===editingId);const item={id:editingId||`${Date.now()}-${Math.random().toString(16).slice(2)}`,type:document.querySelector('input[name="transactionType"]:checked').value,title,amount,date,category:$('transactionCategory').value,note:$('transactionNote').value.trim(),createdAt:existing?.createdAt||Date.now()};
    transactions=transactions.filter(t=>t.id!==editingId);transactions.push(item);save();closeModal();render();showToast(editingId?'Transaction updated':'Transaction added');editingId=null;
  });
  $('transactionList').addEventListener('click',e=>{const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(edit){const t=transactions.find(x=>x.id===edit.dataset.edit);if(!t)return;editingId=t.id;$('modalTitle').textContent='Edit transaction';$('transactionTitle').value=t.title;$('transactionAmount').value=t.amount;$('transactionDate').value=t.date;$('transactionCategory').value=t.category;$('transactionNote').value=t.note||'';document.querySelector(`input[name="transactionType"][value="${t.type}"]`).checked=true;$('transactionModal').showModal();}if(del){const t=transactions.find(x=>x.id===del.dataset.delete);if(!t||!confirm(`Delete "${t.title}"?`))return;transactions=transactions.filter(x=>x.id!==t.id);save();render();showToast('Transaction deleted');}});
  $('transactionSearch').addEventListener('input',renderTransactions);$('typeFilter').addEventListener('change',renderTransactions);
  $('editBudgets').addEventListener('click',()=>{$('monthlyBudget').value=monthlyBudget;$('budgetModal').showModal();});$('closeBudget').addEventListener('click',()=>$('budgetModal').close());$('budgetForm').addEventListener('submit',e=>{e.preventDefault();const v=Number($('monthlyBudget').value);if(v<=0)return;monthlyBudget=v;localStorage.setItem(BUDGET_KEY,String(v));$('budgetModal').close();renderBudget();showToast('Monthly budget updated');});
  function renderGoal(){const g=readJSON(GOAL_KEY,null);if(!g){$('goalProgressWrap').hidden=true;return;}$('goalName').value=g.name;$('goalTarget').value=g.target;$('goalSaved').value=g.saved;$('goalProgressWrap').hidden=false;const p=Math.min(100,g.saved/g.target*100);$('goalProgress').style.width=`${p}%`;$('goalProgressText').textContent=`${Math.round(p)}% saved`;$('goalRemaining').textContent=g.saved>=g.target?'Goal reached!':`${money(g.target-g.saved)} to go`;}
  $('saveGoal').addEventListener('click',()=>{const name=$('goalName').value.trim(),target=Number($('goalTarget').value),saved=Number($('goalSaved').value);if(!name||target<=0||saved<0||!Number.isFinite(target)||!Number.isFinite(saved)){showToast('Enter a goal name and valid amounts');return;}localStorage.setItem(GOAL_KEY,JSON.stringify({name,target,saved}));renderGoal();showToast('Savings goal saved');});
  $('exportCsv').addEventListener('click',()=>{if(!transactions.length){showToast('Add transactions before exporting');return;}const rows=[['Date','Description','Type','Category','Amount','Note'],...transactions.map(t=>[t.date,t.title,t.type,t.category,t.amount,t.note||''])];const csv=rows.map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\r\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='pennypath-transactions.csv';a.click();URL.revokeObjectURL(url);showToast('CSV exported');});
  $('themeToggle').addEventListener('click',()=>{document.body.classList.toggle('dark');localStorage.setItem('pennypath.darkMode',document.body.classList.contains('dark')?'1':'0');});if(localStorage.getItem('pennypath.darkMode')==='1')document.body.classList.add('dark');
  $('mobileMenu').addEventListener('click',()=>$('sidebar').classList.toggle('open'));document.querySelectorAll('.nav-link[href^="#"]').forEach(a=>a.addEventListener('click',()=>{$('sidebar').classList.remove('open');document.querySelectorAll('.nav-link').forEach(n=>n.classList.remove('active'));a.classList.add('active');}));
  render();
})();
