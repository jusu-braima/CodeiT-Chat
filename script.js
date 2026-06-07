const defaultStaff = [
  { id: crypto.randomUUID(), name: 'Jusu Braima', role: 'Founder / CEO' },
  { id: crypto.randomUUID(), name: 'Edward Philip', role: 'M&E Officer' },
  { id: crypto.randomUUID(), name: 'Edison Sahr Gbondo', role: 'Team Member' }
];

let staff = JSON.parse(localStorage.getItem('codeit_staff')) || defaultStaff;
let messages = JSON.parse(localStorage.getItem('codeit_messages')) || [];
let currentUserId = localStorage.getItem('codeit_current_user') || staff[0].id;
let currentChat = { type: 'channel', name: 'General' };

const currentUserSelect = document.getElementById('currentUser');
const staffList = document.getElementById('staffList');
const staffCount = document.getElementById('staffCount');
const chatTitle = document.getElementById('chatTitle');
const chatSubtitle = document.getElementById('chatSubtitle');
const messagesBox = document.getElementById('messages');
const messageForm = document.getElementById('messageForm');
const messageInput = document.getElementById('messageInput');
const addStaffBtn = document.getElementById('addStaff');
const staffNameInput = document.getElementById('staffName');
const staffRoleInput = document.getElementById('staffRole');
const clearChatBtn = document.getElementById('clearChat');

function saveData() {
  localStorage.setItem('codeit_staff', JSON.stringify(staff));
  localStorage.setItem('codeit_messages', JSON.stringify(messages));
  localStorage.setItem('codeit_current_user', currentUserId);
}

function getCurrentUser() {
  return staff.find(person => person.id === currentUserId) || staff[0];
}

function getStaffName(id) {
  const person = staff.find(member => member.id === id);
  return person ? person.name : 'Unknown Staff';
}

function dmKey(userA, userB) {
  return [userA, userB].sort().join('_');
}

function activeChatKey() {
  if (currentChat.type === 'channel') return `channel_${currentChat.name}`;
  return `dm_${dmKey(currentUserId, currentChat.withUserId)}`;
}

function renderStaff() {
  currentUserSelect.innerHTML = staff.map(person => `
    <option value="${person.id}" ${person.id === currentUserId ? 'selected' : ''}>
      ${person.name} - ${person.role}
    </option>
  `).join('');

  staffCount.textContent = `${staff.length}`;

  staffList.innerHTML = staff
    .filter(person => person.id !== currentUserId)
    .map(person => `
      <button class="staff-person ${currentChat.type === 'dm' && currentChat.withUserId === person.id ? 'active' : ''}" data-user-id="${person.id}">
        ${person.name}
        <span>${person.role}</span>
      </button>
    `).join('');

  document.querySelectorAll('.staff-person').forEach(button => {
    button.addEventListener('click', () => {
      currentChat = { type: 'dm', withUserId: button.dataset.userId };
      document.querySelectorAll('.room').forEach(room => room.classList.remove('active'));
      render();
    });
  });
}

function renderChatHeader() {
  if (currentChat.type === 'channel') {
    chatTitle.textContent = `# ${currentChat.name}`;
    chatSubtitle.textContent = 'Public organisation discussion room';
    return;
  }

  const otherPerson = staff.find(person => person.id === currentChat.withUserId);
  chatTitle.textContent = `Direct Message: ${otherPerson ? otherPerson.name : 'Staff'}`;
  chatSubtitle.textContent = otherPerson ? `Private conversation with ${otherPerson.role}` : 'Private conversation';
}

function renderMessages() {
  const key = activeChatKey();
  const chatMessages = messages.filter(message => message.chatKey === key);

  if (chatMessages.length === 0) {
    messagesBox.innerHTML = `<div class="empty-state">No messages yet. Start the conversation.</div>`;
    return;
  }

  messagesBox.innerHTML = chatMessages.map(message => `
    <div class="message ${message.senderId === currentUserId ? 'mine' : ''}">
      <div class="meta"><strong>${getStaffName(message.senderId)}</strong> • ${message.time}</div>
      <p>${escapeHTML(message.text)}</p>
    </div>
  `).join('');

  messagesBox.scrollTop = messagesBox.scrollHeight;
}

function render() {
  renderStaff();
  renderChatHeader();
  renderMessages();
}

function escapeHTML(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

currentUserSelect.addEventListener('change', event => {
  currentUserId = event.target.value;
  currentChat = { type: 'channel', name: 'General' };
  document.querySelectorAll('.room').forEach(room => room.classList.remove('active'));
  document.querySelector('[data-room="General"]').classList.add('active');
  saveData();
  render();
});

document.querySelectorAll('.room').forEach(room => {
  room.addEventListener('click', () => {
    currentChat = { type: 'channel', name: room.dataset.room };
    document.querySelectorAll('.room').forEach(item => item.classList.remove('active'));
    room.classList.add('active');
    render();
  });
});

addStaffBtn.addEventListener('click', () => {
  const name = staffNameInput.value.trim();
  const role = staffRoleInput.value.trim() || 'Staff Member';

  if (!name) {
    alert('Please enter the staff name.');
    return;
  }

  staff.push({ id: crypto.randomUUID(), name, role });
  staffNameInput.value = '';
  staffRoleInput.value = '';
  saveData();
  render();
});

messageForm.addEventListener('submit', event => {
  event.preventDefault();
  const text = messageInput.value.trim();
  if (!text) return;

  messages.push({
    id: crypto.randomUUID(),
    chatKey: activeChatKey(),
    senderId: currentUserId,
    text,
    time: new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
  });

  messageInput.value = '';
  saveData();
  renderMessages();
});

clearChatBtn.addEventListener('click', () => {
  const key = activeChatKey();
  const confirmed = confirm('Do you want to clear messages in this current chat only?');
  if (!confirmed) return;

  messages = messages.filter(message => message.chatKey !== key);
  saveData();
  renderMessages();
});

render();
