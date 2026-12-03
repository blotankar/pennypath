// Local, offline finance helper. No API key or external AI service is used.
const chatbox = document.querySelector('.chatbox');
const chatInput = document.querySelector('.chat-input textarea');
const sendChatBtn = document.querySelector('#send-btn');
const closeBtn = document.querySelector('.close-btn');
const toggler = document.querySelector('.chatbot-toggler');
const answers = [
  { keys: ['budget', 'spend', 'expense'], text: 'Try setting a monthly spending limit, then record each expense as it happens. Review your largest categories once a week.' },
  { keys: ['save', 'saving', 'goal'], text: 'Choose a specific savings target and deadline. Divide the amount you need by the number of months left to find a monthly target.' },
  { keys: ['income', 'salary', 'earn'], text: 'Record income as soon as it arrives. Separating essential bills, savings and flexible spending can make your plan easier to follow.' },
  { keys: ['debt', 'loan', 'credit'], text: 'List each balance, interest rate and minimum payment. Prioritizing high-interest debt can reduce the total interest you pay.' },
  { keys: ['hello', 'hi', 'hey'], text: 'Hi! I can share simple budgeting, saving and spending tips. What would you like help with?' }
];
function addMessage(text, type) { const li=document.createElement('li');li.className=`chat ${type}`;const p=document.createElement('p');p.textContent=text;li.appendChild(p);chatbox.appendChild(li);chatbox.scrollTop=chatbox.scrollHeight; }
function sendMessage(){const message=chatInput.value.trim();if(!message)return;addMessage(message,'outgoing');chatInput.value='';const lower=message.toLowerCase();const match=answers.find(a=>a.keys.some(k=>lower.includes(k)));addMessage(match?match.text:'I can help with general budgeting, saving, income and expense tracking. Try asking about one of those topics.','incoming');}
sendChatBtn?.addEventListener('click',sendMessage);chatInput?.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMessage();}});closeBtn?.addEventListener('click',()=>document.body.classList.remove('show-chatbot'));toggler?.addEventListener('click',()=>document.body.classList.toggle('show-chatbot'));
