class ChatApp {
  constructor() {
    this.currentUser = null
    this.friends = JSON.parse(localStorage.getItem("chatapp_friends")) || []
    this.groups = JSON.parse(localStorage.getItem("chatapp_groups")) || []
    this.messages = JSON.parse(localStorage.getItem("chatapp_messages")) || {}
    this.activeChat = null

    this.initializeEventListeners()
    this.loadSampleData()
  }

  initializeEventListeners() {
    // Login form
    document.getElementById("loginForm").addEventListener("submit", (e) => {
      e.preventDefault()
      this.handleLogin()
    })

    // Add friend modal
    document.getElementById("addFriendBtn").addEventListener("click", () => {
      this.showAddFriendModal()
    })

    document.getElementById("closeAddFriend").addEventListener("click", () => {
      this.hideAddFriendModal()
    })

    document.getElementById("cancelAddFriend").addEventListener("click", () => {
      this.hideAddFriendModal()
    })

    document.getElementById("addFriendForm").addEventListener("submit", (e) => {
      e.preventDefault()
      this.handleAddFriend()
    })

    // Create group modal
    document.getElementById("createGroupBtn").addEventListener("click", () => {
      this.showCreateGroupModal()
    })

    document.getElementById("closeCreateGroup").addEventListener("click", () => {
      this.hideCreateGroupModal()
    })

    document.getElementById("cancelCreateGroup").addEventListener("click", () => {
      this.hideCreateGroupModal()
    })

    document.getElementById("createGroupForm").addEventListener("submit", (e) => {
      e.preventDefault()
      this.handleCreateGroup()
    })

    // Message sending
    document.getElementById("sendBtn").addEventListener("click", () => {
      this.sendMessage()
    })

    document.getElementById("messageInput").addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        this.sendMessage()
      }
    })

    // Search functionality
    document.getElementById("searchInput").addEventListener("input", (e) => {
      this.filterContacts(e.target.value)
    })

    // Modal backdrop clicks
    document.getElementById("addFriendModal").addEventListener("click", (e) => {
      if (e.target.id === "addFriendModal") {
        this.hideAddFriendModal()
      }
    })

    document.getElementById("createGroupModal").addEventListener("click", (e) => {
      if (e.target.id === "createGroupModal") {
        this.hideCreateGroupModal()
      }
    })
  }

  loadSampleData() {
    // Add some sample friends and groups if none exist
    if (this.friends.length === 0) {
      this.friends = [
        {
          id: "friend1",
          email: "alice@example.com",
          name: "Alice Johnson",
          avatar: "fas fa-user",
          lastSeen: "Online",
          type: "friend",
        },
        {
          id: "friend2",
          email: "bob@example.com",
          name: "Bob Smith",
          avatar: "fas fa-user",
          lastSeen: "2 hours ago",
          type: "friend",
        },
      ]
    }

    if (this.groups.length === 0) {
      this.groups = [
        {
          id: "group1",
          name: "Study Group",
          members: ["alice@example.com", "bob@example.com"],
          avatar: "fas fa-users",
          type: "group",
        },
      ]
    }

    // Add sample messages
    if (Object.keys(this.messages).length === 0) {
      this.messages = {
        friend1: [
          {
            id: "msg1",
            text: "Hey! How are you doing?",
            sender: "alice@example.com",
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            type: "received",
          },
          {
            id: "msg2",
            text: "I'm doing great! Thanks for asking.",
            sender: "current_user",
            timestamp: new Date(Date.now() - 3500000).toISOString(),
            type: "sent",
          },
        ],
        friend2: [
          {
            id: "msg3",
            text: "Are you coming to the meeting today?",
            sender: "bob@example.com",
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            type: "received",
          },
        ],
        group1: [
          {
            id: "msg4",
            text: "Let's schedule our next study session",
            sender: "alice@example.com",
            timestamp: new Date(Date.now() - 1800000).toISOString(),
            type: "received",
          },
        ],
      }
    }

    this.saveData()
  }

  handleLogin() {
    const email = document.getElementById("emailInput").value.trim()
    if (email) {
      this.currentUser = email
      document.getElementById("userEmail").textContent = email
      document.getElementById("loginScreen").classList.add("hidden")
      document.getElementById("chatInterface").classList.remove("hidden")
      this.renderContacts()
    }
  }

  showAddFriendModal() {
    document.getElementById("addFriendModal").classList.remove("hidden")
    document.getElementById("friendEmail").focus()
  }

  hideAddFriendModal() {
    document.getElementById("addFriendModal").classList.add("hidden")
    document.getElementById("addFriendForm").reset()
  }

  handleAddFriend() {
    const email = document.getElementById("friendEmail").value.trim()

    if (email && email !== this.currentUser) {
      // Check if friend already exists
      const existingFriend = this.friends.find((f) => f.email === email)
      if (!existingFriend) {
        const newFriend = {
          id: "friend_" + Date.now(),
          email: email,
          name: email.split("@")[0].charAt(0).toUpperCase() + email.split("@")[0].slice(1),
          avatar: "fas fa-user",
          lastSeen: "Online",
          type: "friend",
        }

        this.friends.push(newFriend)
        this.messages[newFriend.id] = []
        this.saveData()
        this.renderContacts()
        this.hideAddFriendModal()

        // Show success feedback
        this.showNotification(`${newFriend.name} added as friend!`)
      } else {
        this.showNotification("Friend already exists!")
      }
    }
  }

  showCreateGroupModal() {
    this.renderFriendsCheckboxes()
    document.getElementById("createGroupModal").classList.remove("hidden")
    document.getElementById("groupName").focus()
  }

  hideCreateGroupModal() {
    document.getElementById("createGroupModal").classList.add("hidden")
    document.getElementById("createGroupForm").reset()
  }

  renderFriendsCheckboxes() {
    const container = document.getElementById("friendsCheckboxes")
    container.innerHTML = ""

    if (this.friends.length === 0) {
      container.innerHTML =
        '<p style="color: var(--text-muted); text-align: center; padding: 1rem;">No friends added yet</p>'
      return
    }

    this.friends.forEach((friend) => {
      const checkboxDiv = document.createElement("div")
      checkboxDiv.className = "friend-checkbox"
      checkboxDiv.innerHTML = `
                <input type="checkbox" id="friend_${friend.id}" value="${friend.email}">
                <label for="friend_${friend.id}">${friend.name}</label>
            `
      container.appendChild(checkboxDiv)
    })
  }

  handleCreateGroup() {
    const groupName = document.getElementById("groupName").value.trim()
    const selectedFriends = Array.from(
      document.querySelectorAll('#friendsCheckboxes input[type="checkbox"]:checked'),
    ).map((cb) => cb.value)

    if (groupName && selectedFriends.length > 0) {
      const newGroup = {
        id: "group_" + Date.now(),
        name: groupName,
        members: selectedFriends,
        avatar: "fas fa-users",
        type: "group",
      }

      this.groups.push(newGroup)
      this.messages[newGroup.id] = []
      this.saveData()
      this.renderContacts()
      this.hideCreateGroupModal()

      this.showNotification(`Group "${groupName}" created!`)
    }
  }

  renderContacts() {
    const container = document.getElementById("contactsList")
    container.innerHTML = ""

    // Combine friends and groups
    const allContacts = [...this.friends, ...this.groups]

    allContacts.forEach((contact) => {
      const contactDiv = document.createElement("div")
      contactDiv.className = "contact-item"
      contactDiv.dataset.contactId = contact.id

      const lastMessage = this.getLastMessage(contact.id)
      const lastMessageText = lastMessage ? lastMessage.text : "No messages yet"
      const lastMessageTime = lastMessage ? this.formatTime(lastMessage.timestamp) : ""

      contactDiv.innerHTML = `
                <div class="avatar">
                    <i class="${contact.avatar}"></i>
                </div>
                <div class="contact-info">
                    <div class="contact-name">${contact.name || contact.email}</div>
                    <div class="last-message">${lastMessageText}</div>
                </div>
                <div class="contact-time">${lastMessageTime}</div>
            `

      contactDiv.addEventListener("click", () => {
        this.selectContact(contact)
      })

      container.appendChild(contactDiv)
    })
  }

  selectContact(contact) {
    // Remove active class from all contacts
    document.querySelectorAll(".contact-item").forEach((item) => {
      item.classList.remove("active")
    })

    // Add active class to selected contact
    document.querySelector(`[data-contact-id="${contact.id}"]`).classList.add("active")

    this.activeChat = contact
    this.showChatContainer()
    this.renderMessages()

    // Update chat header
    document.getElementById("chatName").textContent = contact.name || contact.email
    document.getElementById("chatStatus").textContent =
      contact.type === "group" ? `${contact.members.length} members` : contact.lastSeen || "Online"
  }

  showChatContainer() {
    document.getElementById("welcomeScreen").classList.add("hidden")
    document.getElementById("chatContainer").classList.remove("hidden")
  }

  renderMessages() {
    const container = document.getElementById("messagesContainer")
    container.innerHTML = ""

    const messages = this.messages[this.activeChat.id] || []

    messages.forEach((message) => {
      const messageDiv = document.createElement("div")
      messageDiv.className = `message ${message.type}`

      const senderName =
        message.sender === "current_user" || message.sender === this.currentUser
          ? "You"
          : this.getSenderName(message.sender)

      messageDiv.innerHTML = `
                <div class="message-bubble">
                    <div class="message-text">${message.text}</div>
                    <div class="message-time">${this.formatTime(message.timestamp)}</div>
                </div>
            `

      container.appendChild(messageDiv)
    })

    // Scroll to bottom
    container.scrollTop = container.scrollHeight
  }

  sendMessage() {
    const input = document.getElementById("messageInput")
    const text = input.value.trim()

    if (text && this.activeChat) {
      const message = {
        id: "msg_" + Date.now(),
        text: text,
        sender: this.currentUser,
        timestamp: new Date().toISOString(),
        type: "sent",
      }

      if (!this.messages[this.activeChat.id]) {
        this.messages[this.activeChat.id] = []
      }

      this.messages[this.activeChat.id].push(message)
      this.saveData()
      this.renderMessages()
      this.renderContacts() // Update last message in sidebar

      input.value = ""

      // Simulate a response after a delay
      setTimeout(
        () => {
          this.simulateResponse()
        },
        1000 + Math.random() * 2000,
      )
    }
  }

  simulateResponse() {
    if (!this.activeChat) return

    const responses = [
      "That's interesting!",
      "I see what you mean.",
      "Thanks for sharing!",
      "Let me think about that.",
      "Good point!",
      "I agree with you.",
      "That makes sense.",
      "Tell me more about it.",
      "I understand.",
      "That's a great idea!",
    ]

    const randomResponse = responses[Math.floor(Math.random() * responses.length)]

    const message = {
      id: "msg_" + Date.now(),
      text: randomResponse,
      sender:
        this.activeChat.type === "group"
          ? this.activeChat.members[Math.floor(Math.random() * this.activeChat.members.length)]
          : this.activeChat.email,
      timestamp: new Date().toISOString(),
      type: "received",
    }

    this.messages[this.activeChat.id].push(message)
    this.saveData()
    this.renderMessages()
    this.renderContacts()
  }

  getSenderName(email) {
    const friend = this.friends.find((f) => f.email === email)
    return friend ? friend.name : email.split("@")[0]
  }

  getLastMessage(contactId) {
    const messages = this.messages[contactId] || []
    return messages.length > 0 ? messages[messages.length - 1] : null
  }

  formatTime(timestamp) {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now - date) / (1000 * 60 * 60)

    if (diffInHours < 1) {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    } else if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    } else {
      return date.toLocaleDateString()
    }
  }

  filterContacts(searchTerm) {
    const contacts = document.querySelectorAll(".contact-item")
    const term = searchTerm.toLowerCase()

    contacts.forEach((contact) => {
      const name = contact.querySelector(".contact-name").textContent.toLowerCase()
      const lastMessage = contact.querySelector(".last-message").textContent.toLowerCase()

      if (name.includes(term) || lastMessage.includes(term)) {
        contact.style.display = "flex"
      } else {
        contact.style.display = "none"
      }
    })
  }

  showNotification(message) {
    // Create a simple notification
    const notification = document.createElement("div")
    notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--primary-gradient);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--radius);
            box-shadow: var(--shadow-lg);
            z-index: 1001;
            animation: slideInRight 0.3s ease;
        `
    notification.textContent = message

    document.body.appendChild(notification)

    setTimeout(() => {
      notification.style.animation = "slideOutRight 0.3s ease"
      setTimeout(() => {
        document.body.removeChild(notification)
      }, 300)
    }, 3000)
  }

  saveData() {
    localStorage.setItem("chatapp_friends", JSON.stringify(this.friends))
    localStorage.setItem("chatapp_groups", JSON.stringify(this.groups))
    localStorage.setItem("chatapp_messages", JSON.stringify(this.messages))
  }
}

// Add notification animations
const style = document.createElement("style")
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`
document.head.appendChild(style)

// Initialize the app when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  new ChatApp()
})
