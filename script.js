const contactsData = [
    { id: 'c1', name: 'Rahul Sharma', avatar: 'https://i.pravatar.cc/150?u=1', status: 'online', preview: 'I will upload them right now.' },
    { id: 'c2', name: 'Priya Patel', avatar: 'https://i.pravatar.cc/150?u=2', status: 'offline', preview: 'Sounds good! Catch you later.' },
    { id: 'c3', name: 'Amit Kumar', avatar: 'https://i.pravatar.cc/150?u=3', status: 'online', preview: 'Can you send the report?' },
    { id: 'c4', name: 'Neha Singh', avatar: 'https://i.pravatar.cc/150?u=4', status: 'offline', preview: 'Thanks!' },
    { id: 'c5', name: 'Vikram Verma', avatar: 'https://i.pravatar.cc/150?u=5', status: 'online', preview: 'Let us meet at 3.' }
];

const initialChats = {
    'c1': [
        { id: 1, text: "Hey! Did you check the latest designs?", sender: "received", time: "10:30 AM", status: "read" },
        { id: 2, text: "Yes, they look absolutely stunning! ✨", sender: "sent", time: "10:32 AM", status: "read" },
        { id: 3, text: "Awesome. I'll pass the feedback to the team.", sender: "received", time: "10:33 AM", status: "read" },
        { id: 4, text: "Any idea when the next build will be ready?", sender: "received", time: "10:34 AM", status: "read" },
        { id: 5, text: "Should be ready by EOD. I'll ping you once it's deployed. 🚀", sender: "sent", time: "10:35 AM", status: "read" },
        { id: 6, text: "Perfect, looking forward to it!", sender: "received", time: "10:36 AM", status: "read" },
        { id: 7, text: "Oh, by the way, do we have the final assets for the landing page?", sender: "sent", time: "10:40 AM", status: "read" },
        { id: 8, text: "I'll upload them to the shared folder right now. 📁", sender: "received", time: "10:41 AM", status: "read" }
    ],
    'c2': [
        { id: 101, text: "Hey Priya, are we still on for tomorrow?", sender: "sent", time: "09:00 AM", status: "read" },
        { id: 102, text: "Yes! Let's do 2 PM.", sender: "received", time: "09:05 AM", status: "read" },
        { id: 103, text: "Sounds good! Catch you later.", sender: "sent", time: "09:10 AM", status: "read" }
    ],
    'c3': [
        { id: 201, text: "Can you send the report?", sender: "received", time: "11:00 AM", status: "read" }
    ],
    'c4': [
        { id: 301, text: "Here is the summary.", sender: "sent", time: "Yesterday", status: "read" },
        { id: 302, text: "Thanks!", sender: "received", time: "Yesterday", status: "read" }
    ],
    'c5': [
        { id: 401, text: "Let us meet at 3.", sender: "received", time: "Monday", status: "read" }
    ]
};

class RealTimeChat {
    constructor() {
        this.messageThread = document.getElementById('message-thread');
        this.messageInput = document.getElementById('message-input');
        this.sendBtn = document.getElementById('send-btn');
        this.typingIndicator = document.getElementById('typing-indicator');
        this.emojiBtn = document.getElementById('emoji-btn');
        this.emojiPicker = document.getElementById('emoji-picker');
        this.userStatusText = document.getElementById('user-status-text');
        
        this.contactList = document.getElementById('contact-list');
        this.headerAvatar = document.getElementById('header-avatar');
        this.headerStatusDot = document.getElementById('header-status-dot');
        this.headerUserName = document.getElementById('header-user-name');
        this.searchInput = document.getElementById('search-input');
        
        this.chats = JSON.parse(localStorage.getItem('allChatsHistory')) || initialChats;
        this.currentContactId = 'c1';
        this.currentSearchFilter = '';
        
        this.init();
    }

    init() {
        this.renderContacts();
        this.updateHeader();
        this.renderAllMessages();
        this.setupEventListeners();
        this.scrollToBottom();
    }
    
    updateHeader() {
        const contact = contactsData.find(c => c.id === this.currentContactId);
        if (contact) {
            this.headerAvatar.src = contact.avatar;
            this.headerUserName.textContent = contact.name;
            this.headerStatusDot.className = `status-dot ${contact.status}`;
            this.userStatusText.textContent = contact.status === 'online' ? 'Online' : 'Offline';
            this.userStatusText.className = `status-text ${contact.status}`;
        }
    }

    renderContacts() {
        this.contactList.innerHTML = '';
        contactsData.forEach(contact => {
            if (this.currentSearchFilter && !contact.name.toLowerCase().includes(this.currentSearchFilter)) {
                return; // skip if doesn't match filter
            }
            
            const isActive = contact.id === this.currentContactId;
            const chatHistory = this.chats[contact.id] || [];
            const lastMsg = chatHistory.length > 0 ? chatHistory[chatHistory.length - 1].text : contact.preview;
            
            const contactDiv = document.createElement('div');
            contactDiv.className = `contact ${isActive ? 'active' : ''}`;
            contactDiv.onclick = () => this.switchContact(contact.id);
            
            contactDiv.innerHTML = `
                <div class="avatar-container">
                    <img src="${contact.avatar}" alt="Avatar" class="avatar">
                    <span class="status-dot ${contact.status}"></span>
                </div>
                <div class="contact-info">
                    <div class="contact-name">${contact.name}</div>
                    <div class="contact-pre">${lastMsg}</div>
                </div>
            `;
            this.contactList.appendChild(contactDiv);
        });
    }

    switchContact(contactId) {
        if (this.currentContactId === contactId) return;
        this.currentContactId = contactId;
        
        this.updateHeader();
        this.renderContacts();
        this.renderAllMessages();
        this.scrollToBottom();
    }

    setupEventListeners() {
        this.searchInput.addEventListener('input', (e) => {
            this.currentSearchFilter = e.target.value.toLowerCase();
            this.renderContacts();
        });

        this.sendBtn.addEventListener('click', () => this.handleSendMessage());
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSendMessage();
            }
        });

        this.emojiBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.emojiPicker.classList.toggle('show');
        });

        this.emojiPicker.addEventListener('click', (e) => {
            if (e.target.tagName === 'SPAN') {
                const emoji = e.target.textContent;
                this.messageInput.value += emoji;
                this.messageInput.focus();
                this.emojiPicker.classList.remove('show');
            }
        });

        document.addEventListener('click', (e) => {
            if (!this.emojiPicker.contains(e.target) && e.target !== this.emojiBtn) {
                this.emojiPicker.classList.remove('show');
            }
        });
    }

    saveMessages() {
        localStorage.setItem('allChatsHistory', JSON.stringify(this.chats));
    }

    getCurrentTime() {
        return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    createMessageElement(msg) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${msg.sender}`;
        msgDiv.id = `msg-${msg.id}`;

        let statusHtml = '';
        if (msg.sender === 'sent') {
            let iconName = 'check'; // a single tick means sent
            let statusClass = 'sent';
            if (msg.status === 'delivered') { iconName = 'done_all'; statusClass = 'delivered'; }
            if (msg.status === 'read') { iconName = 'done_all'; statusClass = 'read'; }

            statusHtml = `
                <div class="read-receipt ${statusClass}" id="receipt-${msg.id}">
                    <span class="material-symbols-outlined">${iconName}</span>
                </div>
            `;
        }

        msgDiv.innerHTML = `
            <div class="message-content">
                ${msg.text}
            </div>
            <div class="message-meta">
                <span class="time">${msg.time}</span>
                ${statusHtml}
            </div>
        `;
        
        return msgDiv;
    }

    renderAllMessages() {
        const children = Array.from(this.messageThread.children);
        children.forEach(child => {
            if (child.id !== 'typing-indicator') {
                this.messageThread.removeChild(child);
            }
        });

        const activeChat = this.chats[this.currentContactId] || [];
        activeChat.forEach(msg => {
            const el = this.createMessageElement(msg);
            this.messageThread.insertBefore(el, this.typingIndicator);
        });
    }

    appendMessage(msg, contactId) {
        if (!this.chats[contactId]) this.chats[contactId] = [];
        this.chats[contactId].push(msg);
        this.saveMessages();
        
        if (this.currentContactId === contactId) {
            const el = this.createMessageElement(msg);
            this.messageThread.insertBefore(el, this.typingIndicator);
            this.scrollToBottom();
        }
        
        // update the latest text in side menu
        this.renderContacts();
        return msg.id;
    }

    updateMessageStatus(id, newStatus, contactId) {
        const activeChat = this.chats[contactId];
        if (!activeChat) return;
        
        const msg = activeChat.find(m => m.id === id);
        if (msg) {
            msg.status = newStatus;
            this.saveMessages();
            
            if (this.currentContactId === contactId) {
                const receiptEl = document.getElementById(`receipt-${id}`);
                if (receiptEl) {
                    receiptEl.className = `read-receipt ${newStatus}`;
                    const icon = receiptEl.querySelector('.material-symbols-outlined');
                    icon.textContent = newStatus === 'sent' ? 'check' : 'done_all';
                }
            }
        }
    }

    scrollToBottom() {
        this.messageThread.scrollTop = this.messageThread.scrollHeight;
    }

    handleSendMessage() {
        const text = this.messageInput.value.trim();
        if (!text) return;

        this.messageInput.value = '';

        const newMsgId = Date.now();
        const newMsg = {
            id: newMsgId,
            text,
            sender: 'sent',
            time: this.getCurrentTime(),
            status: 'sent'
        };

        const activeContactId = this.currentContactId;
        this.appendMessage(newMsg, activeContactId);

        setTimeout(() => this.updateMessageStatus(newMsgId, 'delivered', activeContactId), 1000);
        setTimeout(() => this.updateMessageStatus(newMsgId, 'read', activeContactId), 2500);

        this.simulateReply(activeContactId);
    }

    simulateReply(contactId) {
        setTimeout(() => {
            if (this.currentContactId === contactId) {
                this.typingIndicator.style.display = 'flex';
                this.scrollToBottom();
                
                if (this.userStatusText) {
                    this.userStatusText.textContent = 'Typing...';
                    this.userStatusText.classList.remove('online', 'offline');
                    this.userStatusText.classList.add('typing');
                }
            }
            
            setTimeout(() => {
                if (this.currentContactId === contactId) {
                    this.typingIndicator.style.display = 'none';
                    this.updateHeader(); // switch back to normal state
                }
                
                const replies = [
                    "That's so cool! 🚀",
                    "I totally agree.",
                    "Could you explain that more?",
                    "Haha, nice one 😂",
                    "Sure thing. I'll look into it.",
                    "Wow, I didn't know that! 🤯",
                    "Let's catch up later today to discuss this.",
                    "I love the direction this is heading! ✨",
                    "Can you send me the details?",
                    "No way! That's awesome.",
                    "Sounds like a plan to me! 🔥",
                    "I'll get back to you in a few minutes.",
                    "Incredible work on this.",
                    "I'm on it! 🫡",
                    "Got it. Thanks! 🙌",
                    "Are you sure about that?",
                    "Perfect! ✅",
                    "Let's review this in our next meeting.",
                    "Absolutely, we can do that.",
                    "Interesting perspective! 🤔",
                    "I'll check and let you know ASAP.",
                    "That makes sense.",
                    "Please keep me updated! 📈",
                    "Just saw this. Looking into it right away.",
                    "Can we jump on a quick call for this? 📞",
                    "Awesome, great job! 🎉",
                    "Thanks for the update.",
                    "I'll ping the team about this. 💬",
                    "Could you share the link?",
                    "On my way! 🏃‍♂️",
                    "You're the best! 🌟",
                    "Let me double-check that and get back to you.",
                    "Is this a priority for today? ⏳"
                ];
                
                const replyText = replies[Math.floor(Math.random() * replies.length)];
                
                this.appendMessage({
                    id: Date.now(),
                    text: replyText,
                    sender: 'received',
                    time: this.getCurrentTime(),
                    status: 'read'
                }, contactId);
            }, 2000 + Math.random() * 2000);
        }, 1500);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new RealTimeChat();
});
