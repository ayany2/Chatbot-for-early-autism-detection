let chats = JSON.parse(localStorage.getItem("chats")) || [] //LOCAL STORAGE, SWITCH TO PHP OR WHATEVER WE USING.
let currentChat = null
let isTyping = false

// IMPORTANT, LOCAL STORAGE IS BEING USED FOR NOW, BUT HAVE TO SWITHC TO PHP or whatever we using.
function save(){
    localStorage.setItem("chats", JSON.stringify(chats))
}

function newChat(){
    showNewChatWindow() // Show custom window instead of prompt
}

function renderChats(){
    const list = document.getElementById("chatList")
    if (!list) return
    
    list.innerHTML = ""

    // Sort chats by most recent.
    chats.sort((a, b) => {
        const aTime = a.messages.length > 0 ? new Date(a.messages[a.messages.length-1].timestamp) : 0
        const bTime = b.messages.length > 0 ? new Date(b.messages[b.messages.length-1].timestamp) : 0
        return bTime - aTime
    })

    chats.forEach(chat => {
        const li = document.createElement("li")
        
        // Get last message preview.
        const lastMsg = chat.messages.length > 0 
            ? chat.messages[chat.messages.length - 1].text.substring(0, 30)
            : "New chat"
        
        const timeStr = chat.messages.length > 0 
            ? new Date(chat.messages[chat.messages.length-1].timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
            : ''
        
        li.innerHTML = `
            <div style="flex:1; overflow:hidden;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <strong>${chat.name || "Chat " + chat.id}</strong>
                    <small style="font-size:10px; opacity:0.5;">${timeStr}</small>
                </div>
                <small style="display:block; font-size:11px; opacity:0.7; margin-top:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                    ${lastMsg}${lastMsg.length > 29 ? '..' : ''}
                </small>
            </div>
            <span onclick='event.stopPropagation(); deleteChat(${chat.id})' style="cursor:pointer; padding:0 5px;">✕</span>
        `

        li.onclick = () => {
            currentChat = chat.id
            renderMessages()
            highlightActiveChat(li)
        }

        list.appendChild(li)
    })
    
    // Highlight active chat.
    if (currentChat) {
        const activeLi = Array.from(list.children).find(li => {
            return chats.find(c => c.id === currentChat)?.name === li.querySelector('strong')?.textContent
        })
        if (activeLi) highlightActiveChat(activeLi)
    }
}

function highlightActiveChat(element) {
    document.querySelectorAll('#chatList li').forEach(item => {
        item.style.background = ''
        item.style.color = ''
        item.style.transform = ''
    })
    if (element) {
        element.style.background = 'var(--secondary)'
        element.style.color = 'white'
        element.querySelector('small')?.style.setProperty('opacity', '0.9')
    }
}   

function deleteChat(id){
    showDeleteWindow(id) // Show custom window instead of confirm
}

function renderMessages(){
    const box = document.getElementById("messages")
    if (!box) return
    
    box.innerHTML = ""

    const chat = chats.find(c => c.id === currentChat)
    if (!chat) {
        box.innerHTML = `
            <div class="welcome-message">
                <h3>👋 Welcome to ASDetectBot</h3>
                <p>Select a chat or start a new conversation</p>
            </div>
        `
        return
    }

    chat.messages.forEach(m => {
        appendMessage(m.role, m.text)
    })

    // Scroll to bottom.
    setTimeout(() => {
        box.scrollTop = box.scrollHeight
    }, 100)
}

function appendMessage(role, text) {
    const box = document.getElementById("messages")
    const div = document.createElement("div")
    div.className = "message " + role
    div.innerText = text
    box.appendChild(div)
    box.scrollTop = box.scrollHeight
}

function showTypingIndicator() {
    if (isTyping) return
    isTyping = true

    //Disabling the button and changing it into a lock icon.
    const btn = document.getElementById("sendBtn")
    btn.disabled = true
    btn.textContent = "🔒" // lock icon
    
    const box = document.getElementById("messages")
    const typingDiv = document.createElement("div")
    typingDiv.className = "typing"
    typingDiv.id = "typing-indicator"
    typingDiv.innerHTML = "<span></span><span></span><span></span>"
    box.appendChild(typingDiv)
    box.scrollTop = box.scrollHeight
}

function removeTypingIndicator() {
    const typing = document.getElementById("typing-indicator")
    if (typing) typing.remove()
    isTyping = false

    const btn = document.getElementById("sendBtn")

    btn.disabled = false
    btn.textContent = "Send"

}

function sendMessage(){

    if (isTyping) return; // block message sending while bot is responding.

    const input = document.getElementById("msgInput")
    const text = input.value.trim()

    if (!text) {
        return
    }
    if (!currentChat) {
        newChat()
        // After newChat(), check if a chat was actually created
        if (!currentChat) {
            return; // User cancelled, so don't send message
        
        }
    }

    const chat = chats.find(c => c.id === currentChat)
    if (!chat) return

    // Add timestamp to message
    const timestamp = new Date().toISOString()
    
    // Add user message
    chat.messages.push({
        role: "user", 
        text: text,
        timestamp: timestamp
    })
    
    input.value = ""
    save()
    renderMessages()
    
    // Animation for the bot thinking/ Typing, monkey brain moment or smth.
    showTypingIndicator()
    
    //  replacing the typing indicator with an actual message + adding the illusion of "thinking".
    setTimeout(() => {
        
        // Send the bot's message.
        chat.messages.push({
            role: "bot",
            text: getBotResponse(text),
            timestamp: new Date().toISOString()
        })

        removeTypingIndicator()

        save()
        renderMessages()
        renderChats() // Update the chat list preview, as in show the latest message in it.
    }, 1500 + Math.random() * 1000) // random-ish delay of time just so it's not jarring on the eyes.
}

function handleKeyPress(event) {
     if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault() // stop newline
        if (!isTyping) sendMessage()
    }
}
// bot answers.
function getBotResponse(userMessage) {
    // Gota figure out how this works when Mina and Aya get us the chat bot.
    const lowerMsg = userMessage.toLowerCase()
    
    
    return "This is the default respone you will keep getting no matter what, sorry, I am not actually a bot or anything yet :3."
}

function toggleTheme(){
    document.body.classList.toggle("dark")
    // Save theme preference.
    const isDark = document.body.classList.contains("dark")
    localStorage.setItem("darkMode", document.body.classList.contains("dark"))
    updateThemeIcon()
}
function updateThemeIcon() {
    const btn = document.getElementById("themeToggle")
    if (!btn) return

    if (document.body.classList.contains("dark")) {
        btn.textContent = "☀️"
    } else {
        btn.textContent = "🌙"
    }
}

// Handle back button from browser.
window.addEventListener('popstate', function(event) {
    window.location.href = 'index.html'
})

// Window management functions
function showDeleteWindow(chatId) {
    const window = document.getElementById('deleteWindow')
    window.style.display = 'flex'
    
    // Store the chat ID to delete
    window.dataset.chatId = chatId
    
    // Focus the delete button
    document.getElementById('confirmDelete').focus()
}

function hideDeleteWindow() {
    document.getElementById('deleteWindow').style.display = 'none'
}

function showNewChatWindow() {
    const window = document.getElementById('newChatWindow')
    window.style.display = 'flex'
    document.getElementById('newChatName').value = '' // Clear input
    document.getElementById('newChatName').focus() // Focus input
}

function hideNewChatWindow() {
    document.getElementById('newChatWindow').style.display = 'none'
}

function setupWindowListeners() {
    // Delete window buttons
    document.getElementById('confirmDelete').onclick = () => {
        const window = document.getElementById('deleteWindow')
        const chatId = parseInt(window.dataset.chatId)
        
        // Perform delete
        chats = chats.filter(c => c.id !== chatId)
        
        if (currentChat === chatId) {
            currentChat = chats.length > 0 ? chats[0].id : null
        }
        
        save()
        renderChats()
        renderMessages()
        
        hideDeleteWindow()
        
        // Focus input if there's a chat
        if (currentChat) {
            document.getElementById("msgInput")?.focus()
        }
    }
    
    document.getElementById('cancelDelete').onclick = hideDeleteWindow
    
    // New chat window buttons
    document.getElementById('confirmNewChat').onclick = () => {
        const input = document.getElementById('newChatName')
        const chatName = input.value.trim()
        const id = Date.now()
        
        chats.push({
            id: id,
            name: chatName || "Chat " + id, //If they entered empty string, use default
            messages: [],
            timestamp: new Date().toLocaleString()
        })
        
        currentChat = id
        save()
        renderChats()
        renderMessages()
        
        // Focus input.
        document.getElementById("msgInput")?.focus()
        
        hideNewChatWindow()
    }
    
    document.getElementById('cancelNewChat').onclick = hideNewChatWindow
    
    // Close windows when clicking outside
    window.onclick = (event) => {
        if (event.target.classList.contains('window')) {
            event.target.style.display = 'none'
        }
    }
    
    // Handle Enter key in new chat input
    document.getElementById('newChatName').onkeypress = (e) => {
        if (e.key === 'Enter') {
            document.getElementById('confirmNewChat').click()
        }
    }
}

window.onload = () => {
    // Load theme preference.
    if (localStorage.getItem("darkMode") === "true") {
        document.body.classList.add("dark")
    }
    updateThemeIcon()
    
    renderChats()

    if (chats.length === 0) {
        newChat()
    } else {
        currentChat = chats[0].id
        renderMessages()
        // Highlight first chat.
        setTimeout(() => {
            const firstChat = document.querySelector('#chatList li')
            if (firstChat) {
                highlightActiveChat(firstChat)
            }
        }, 100)
    }

    // Dynamic text area size
    const textarea = document.getElementById("msgInput")

    textarea.addEventListener("input", () => {
        textarea.style.height = "auto"
        textarea.style.height = textarea.scrollHeight + "px"
    })

    // Focus input
    document.getElementById("msgInput")?.focus()
    
    // Add window button event listeners
    setupWindowListeners()
}