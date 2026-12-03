(async () => {
 const $=id=>document.getElementById(id), fmt=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(n||0);
 const sessionResponse=await fetch('/api/session',{credentials:'same-origin'}),sessionData=await sessionResponse.json();
 if(!sessionData.authenticated||!sessionData.user){window.location.replace('/login.html');return;}
 let all=[];try{all=JSON.parse(localStorage.getItem(`pennypath.${sessionData.user.id}.transactions.v2`)||'[]')}catch{}
 const now=new Date();$('reportMonth').value=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
 function render(){const month=$('reportMonth').value,items=all.filter(t=>t.date.startsWith(month)),income=items.filter(t=>t.type==='income').reduce((s,t)=>s+Number(t.amount),0),expenseItems=items.filter(t=>t.type==='expense'),expense=expenseItems.reduce((s,t)=>s+Number(t.amount),0);$('reportIncome').textContent=fmt(income);$('reportExpense').textContent=fmt(expense);$('reportNet').textContent=fmt(income-expense);
 const cats={};expenseItems.forEach(t=>cats[t.category]=(cats[t.category]||0)+Number(t.amount));const entries=Object.entries(cats).sort((a,b)=>b[1]-a[1]);$('categoryReport').innerHTML=entries.length?entries.map(([name,value])=>`<div class="report-row"><span>${name.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</span><strong>${fmt(value)}</strong></div>`).join(''):'<div class="report-empty">No expense records for this month yet.</div>';
 const sorted=[...items].sort((a,b)=>b.date.localeCompare(a.date));$('monthTransactions').innerHTML=sorted.length?sorted.map(t=>`<div class="report-row"><span>${t.title.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))} · ${t.date}</span><strong style="color:${t.type==='income'?'#299466':'#c77969'}">${t.type==='income'?'+':'−'}${fmt(t.amount)}</strong></div>`).join(''):'<div class="report-empty">No transactions for this month yet.</div>';
 }
 $('reportMonth').addEventListener('change',render);render();
})();
