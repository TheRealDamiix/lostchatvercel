import React, { useState, useEffect, useRef } from 'react';
import { Send, Hash, Volume2, Settings, Users, Plus, Mic, Headphones, VideoIcon, Paperclip, Image, File, X, Download } from 'lucide-react';
import io from 'socket.io-client';

// Update this with your Vercel backend URL after deployment
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:3001';

const LostChat = () => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [currentChannel, setCurrentChannel] = useState('general');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState({
    general: [],
    gaming: [],
    strategy: [],
    'off-topic': []
  });
  const [uploadingFile, setUploadingFile] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [typingUsers, setTypingUsers] = useState([]);
  
  const [channels] = useState([
    { id: 'general', name: 'general', type: 'text' },
    { id: 'gaming', name: 'gaming', type: 'text' },
    { id: 'strategy', name: 'strategy', type: 'text' },
    { id: 'off-topic', name: 'off-topic', type: 'text' },
    { id: 'voice-1', name: 'Squad Voice', type: 'voice', users: 0 },
    { id: 'voice-2', name: 'Chill Lounge', type: 'voice', users: 0 }
  ]);
  
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [currentUser] = useState({
    name: 'Guest' + Math.floor(Math.random() * 1000),
    avatar: 'G' + Math.floor(Math.random() * 10),
    color: `#${Math.floor(Math.random()*16777215).toString(16)}`
  });
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages, currentChannel]);
  
  // Initialize socket connection
  useEffect(() => {
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);
    
    newSocket.on('connect', () => {
      setConnected(true);
      console.log('Connected to LostChat server');
      
      newSocket.emit('user:join', currentUser);
      newSocket.emit('channel:join', 'general');
    });
    
    newSocket.on('disconnect', () => {
      setConnected(false);
      console.log('Disconnected from server');
    });
    
    newSocket.on('messages:history', (data) => {
      setMessages(prev => ({
        ...prev,
        [data.channel]: data.messages
      }));
    });
    
    newSocket.on('message:received', (data) => {
      setMessages(prev => ({
        ...prev,
        [data.channel]: [...(prev[data.channel] || []), data.message]
      }));
    });
    
    newSocket.on('users:list', (usersList) => {
      setOnlineUsers(usersList);
    });
    
    newSocket.on('user:joined', (user) => {
      setOnlineUsers(prev => [...prev, user]);
    });
    
    newSocket.on('user:left', (userId) => {
      setOnlineUsers(prev => prev.filter(u => u.id !== userId));
    });
    
    newSocket.on('user:typing', (data) => {
      if (data.channel === currentChannel) {
        setTypingUsers(prev => [...new Set([...prev, data.user])]);
      }
    });
    
    newSocket.on('user:stopped-typing', (data) => {
      if (data.channel === currentChannel) {
        setTypingUsers(prev => prev.filter(u => u !== data.user));
      }
    });
    
    return () => {
      newSocket.close();
    };
  }, []);
  
  const handleChannelChange = (channelId) => {
    if (socket && channels.find(c => c.id === channelId && c.type === 'text')) {
      setCurrentChannel(channelId);
      socket.emit('channel:join', channelId);
      setTypingUsers([]);
    }
  };
  
  const handleTyping = () => {
    if (!socket) return;
    
    socket.emit('typing:start', { channel: currentChannel });
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing:stop', { channel: currentChannel });
    }, 1000);
  };
  
  const sendMessage = (e) => {
    e.preventDefault();
    if (!message.trim() || !socket) return;
    
    socket.emit('message:send', {
      channel: currentChannel,
      text: message
    });
    
    socket.emit('typing:stop', { channel: currentChannel });
    setMessage('');
  };
  
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };
  
  const uploadFile = async () => {
    if (!selectedFile || !socket) return;
    
    setUploadingFile(true);
    
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      
      const response = await fetch(`${SOCKET_URL}/api/upload`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) throw new Error('Upload failed');
      
      const fileInfo = await response.json();
      
      socket.emit('file:message', {
        channel: currentChannel,
        text: `Shared a file: ${fileInfo.fileName}`,
        fileName: fileInfo.fileName,
        fileUrl: fileInfo.fileUrl,
        fileSize: fileInfo.fileSize,
        fileType: fileInfo.fileType
      });
      
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('File upload error:', error);
      alert('Failed to upload file');
    } finally {
      setUploadingFile(false);
    }
  };
  
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };
  
  const getStatusColor = (status) => {
    switch(status) {
      case 'online': return '#22c55e';
      case 'idle': return '#f59e0b';
      case 'dnd': return '#ef4444';
      default: return '#64748b';
    }
  };
  
  const isImageFile = (fileType) => {
    return fileType && fileType.startsWith('image/');
  };
  
  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      margin: 0,
      padding: 0,
      background: '#0a0e1a',
      fontFamily: '"Rajdhani", "Orbitron", system-ui, sans-serif',
      color: '#e2e8f0',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Connection status */}
      <div style={{
        position: 'absolute',
        top: '12px',
        right: '12px',
        zIndex: 1000,
        padding: '6px 12px',
        borderRadius: '6px',
        background: connected ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
        border: `1px solid ${connected ? '#22c55e' : '#ef4444'}`,
        fontSize: '12px',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '6px'
      }}>
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: connected ? '#22c55e' : '#ef4444',
          animation: connected ? 'pulse 2s ease-in-out infinite' : 'none'
        }} />
        {connected ? 'Connected' : 'Disconnected'}
      </div>
      
      {/* Animated background */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: `
          radial-gradient(circle at 20% 50%, rgba(168, 85, 247, 0.08) 0%, transparent 50%),
          radial-gradient(circle at 80% 80%, rgba(34, 211, 238, 0.08) 0%, transparent 50%),
          radial-gradient(circle at 40% 20%, rgba(251, 146, 60, 0.05) 0%, transparent 50%)
        `,
        animation: 'pulse 8s ease-in-out infinite',
        pointerEvents: 'none'
      }} />
      
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=Orbitron:wght@700;900&display=swap');
        
        @keyframes pulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.6; }
        }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .channel-item {
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .channel-item:hover {
          background: rgba(168, 85, 247, 0.1);
          transform: translateX(4px);
        }
        
        .message-item {
          animation: slideIn 0.3s ease-out;
        }
        
        .input-glow:focus {
          outline: none;
          box-shadow: 0 0 0 2px rgba(168, 85, 247, 0.4), 0 0 20px rgba(168, 85, 247, 0.2);
        }
        
        .user-card:hover {
          background: rgba(168, 85, 247, 0.05);
          border-left: 3px solid #a855f7;
        }
        
        .file-preview {
          transition: all 0.2s;
        }
        
        .file-preview:hover {
          transform: scale(1.02);
          box-shadow: 0 4px 12px rgba(168, 85, 247, 0.3);
        }
      `}</style>
      
      <div style={{
        display: 'flex',
        height: '100%',
        position: 'relative',
        zIndex: 1
      }}>
        {/* Server Sidebar */}
        <div style={{
          width: '72px',
          background: 'linear-gradient(180deg, #0f1419 0%, #1a1f2e 100%)',
          borderRight: '1px solid rgba(168, 85, 247, 0.2)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '12px 0',
          gap: '12px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: '"Orbitron", sans-serif',
            fontSize: '20px',
            fontWeight: '900',
            color: 'white',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(168, 85, 247, 0.4)',
            transition: 'transform 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            LC
          </div>
          
          <div style={{
            width: '32px',
            height: '2px',
            background: 'rgba(168, 85, 247, 0.3)',
            borderRadius: '2px'
          }} />
          
          {['S1', 'S2', 'S3'].map((server, idx) => (
            <div key={idx} style={{
              width: '48px',
              height: '48px',
              borderRadius: '16px',
              background: '#1a1f2e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
              fontWeight: '700',
              color: '#64748b',
              cursor: 'pointer',
              border: '1px solid rgba(168, 85, 247, 0.2)',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderRadius = '12px';
              e.currentTarget.style.background = 'rgba(168, 85, 247, 0.2)';
              e.currentTarget.style.color = '#a855f7';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderRadius = '16px';
              e.currentTarget.style.background = '#1a1f2e';
              e.currentTarget.style.color = '#64748b';
            }}
            >
              {server}
            </div>
          ))}
          
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '16px',
            background: '#1a1f2e',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            border: '1px dashed rgba(168, 85, 247, 0.4)',
            color: '#a855f7',
            marginTop: 'auto'
          }}>
            <Plus size={24} />
          </div>
        </div>
        
        {/* Channels Sidebar */}
        <div style={{
          width: '240px',
          background: 'linear-gradient(180deg, #151921 0%, #1a1f2e 100%)',
          borderRight: '1px solid rgba(168, 85, 247, 0.2)',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            padding: '16px',
            borderBottom: '1px solid rgba(168, 85, 247, 0.2)',
            fontFamily: '"Orbitron", sans-serif',
            fontSize: '16px',
            fontWeight: '700',
            color: '#a855f7',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            textShadow: '0 0 10px rgba(168, 85, 247, 0.5)'
          }}>
            LOSTCHAT
            <div style={{
              fontSize: '10px',
              color: '#64748b',
              marginTop: '4px',
              letterSpacing: '1px'
            }}>
              BETA v0.1
            </div>
          </div>
          
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px 8px'
          }}>
            <div style={{
              fontSize: '11px',
              fontWeight: '700',
              color: '#64748b',
              padding: '0 8px 8px',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              Text Channels
            </div>
            
            {channels.filter(c => c.type === 'text').map(channel => (
              <div
                key={channel.id}
                className="channel-item"
                onClick={() => handleChannelChange(channel.id)}
                style={{
                  padding: '8px 12px',
                  marginBottom: '4px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: currentChannel === channel.id ? 'rgba(168, 85, 247, 0.2)' : 'transparent',
                  color: currentChannel === channel.id ? '#a855f7' : '#94a3b8',
                  fontWeight: currentChannel === channel.id ? '600' : '500'
                }}
              >
                <Hash size={18} />
                <span>{channel.name}</span>
              </div>
            ))}
            
            <div style={{
              fontSize: '11px',
              fontWeight: '700',
              color: '#64748b',
              padding: '16px 8px 8px',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              Voice Channels
            </div>
            
            {channels.filter(c => c.type === 'voice').map(channel => (
              <div
                key={channel.id}
                className="channel-item"
                style={{
                  padding: '8px 12px',
                  marginBottom: '4px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: '#94a3b8',
                  fontWeight: '500'
                }}
              >
                <Volume2 size={18} />
                <span>{channel.name}</span>
                {channel.users > 0 && (
                  <span style={{
                    marginLeft: 'auto',
                    fontSize: '11px',
                    background: 'rgba(168, 85, 247, 0.3)',
                    padding: '2px 6px',
                    borderRadius: '10px'
                  }}>
                    {channel.users}
                  </span>
                )}
              </div>
            ))}
          </div>
          
          {/* User Panel */}
          <div style={{
            padding: '12px',
            background: '#0f1419',
            borderTop: '1px solid rgba(168, 85, 247, 0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: currentUser.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: '700',
              position: 'relative'
            }}>
              {currentUser.avatar}
              <div style={{
                position: 'absolute',
                bottom: '-2px',
                right: '-2px',
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: connected ? '#22c55e' : '#64748b',
                border: '2px solid #0f1419'
              }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: '600' }}>{currentUser.name}</div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>Beta Tester</div>
            </div>
            <Settings size={18} style={{ color: '#64748b', cursor: 'pointer' }} />
          </div>
        </div>
        
        {/* Main Chat Area */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          background: '#151921'
        }}>
          {/* Channel Header */}
          <div style={{
            padding: '12px 20px',
            borderBottom: '1px solid rgba(168, 85, 247, 0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: 'linear-gradient(90deg, rgba(168, 85, 247, 0.1) 0%, transparent 100%)'
          }}>
            <Hash size={24} style={{ color: '#a855f7' }} />
            <span style={{
              fontSize: '18px',
              fontWeight: '700',
              fontFamily: '"Orbitron", sans-serif',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              {currentChannel}
            </span>
            <div style={{
              marginLeft: 'auto',
              display: 'flex',
              gap: '16px'
            }}>
              <Mic size={20} style={{ color: '#64748b', cursor: 'pointer' }} />
              <Headphones size={20} style={{ color: '#64748b', cursor: 'pointer' }} />
              <VideoIcon size={20} style={{ color: '#64748b', cursor: 'pointer' }} />
            </div>
          </div>
          
          {/* Messages */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            {(messages[currentChannel] || []).length === 0 ? (
              <div style={{
                textAlign: 'center',
                color: '#64748b',
                padding: '40px 20px',
                fontStyle: 'italic'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>💬</div>
                <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
                  Welcome to #{currentChannel}
                </div>
                <div style={{ fontSize: '14px' }}>
                  Start the conversation by sending a message below
                </div>
              </div>
            ) : (
              (messages[currentChannel] || []).map((msg, idx) => (
                <div
                  key={msg.id}
                  className="message-item"
                  style={{
                    display: 'flex',
                    gap: '12px',
                    animationDelay: `${idx * 0.05}s`
                  }}
                >
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '12px',
                    background: msg.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    fontWeight: '700',
                    flexShrink: 0,
                    boxShadow: `0 4px 12px ${msg.color}40`
                  }}>
                    {msg.avatar}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '4px'
                    }}>
                      <span style={{
                        fontWeight: '600',
                        fontSize: '15px',
                        color: msg.color
                      }}>
                        {msg.user}
                      </span>
                      <span style={{
                        fontSize: '12px',
                        color: '#64748b'
                      }}>
                        {msg.time}
                      </span>
                    </div>
                    <div style={{
                      color: '#cbd5e1',
                      fontSize: '15px',
                      lineHeight: '1.5'
                    }}>
                      {msg.text}
                    </div>
                    
                    {/* File attachment */}
                    {msg.file && (
                      <div className="file-preview" style={{
                        marginTop: '8px',
                        padding: '12px',
                        background: 'rgba(168, 85, 247, 0.1)',
                        border: '1px solid rgba(168, 85, 247, 0.3)',
                        borderRadius: '8px',
                        maxWidth: '400px'
                      }}>
                        {isImageFile(msg.file.type) ? (
                          <img 
                            src={`${SOCKET_URL}${msg.file.url}`}
                            alt={msg.file.name}
                            style={{
                              maxWidth: '100%',
                              borderRadius: '6px',
                              marginBottom: '8px'
                            }}
                          />
                        ) : (
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px'
                          }}>
                            <File size={32} style={{ color: '#a855f7' }} />
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: '14px', fontWeight: '600' }}>
                                {msg.file.name}
                              </div>
                              <div style={{ fontSize: '12px', color: '#64748b' }}>
                                {formatFileSize(msg.file.size)}
                              </div>
                            </div>
                          </div>
                        )}
                        <a
                          href={`${SOCKET_URL}${msg.file.url}`}
                          download={msg.file.name}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            color: '#a855f7',
                            fontSize: '13px',
                            fontWeight: '600',
                            textDecoration: 'none',
                            marginTop: '8px'
                          }}
                        >
                          <Download size={14} />
                          Download
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            
            {/* Typing indicator */}
            {typingUsers.length > 0 && (
              <div style={{
                fontSize: '13px',
                color: '#64748b',
                fontStyle: 'italic',
                paddingLeft: '52px'
              }}>
                {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
          
          {/* File preview */}
          {selectedFile && (
            <div style={{
              padding: '12px 20px',
              background: 'rgba(168, 85, 247, 0.1)',
              borderTop: '1px solid rgba(168, 85, 247, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <File size={20} style={{ color: '#a855f7' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>
                  {selectedFile.name}
                </div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  {formatFileSize(selectedFile.size)}
                </div>
              </div>
              <button
                onClick={uploadFile}
                disabled={uploadingFile}
                style={{
                  background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '6px 12px',
                  color: 'white',
                  cursor: uploadingFile ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  fontSize: '13px',
                  opacity: uploadingFile ? 0.6 : 1
                }}
              >
                {uploadingFile ? 'Uploading...' : 'Send'}
              </button>
              <button
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  padding: '6px'
                }}
              >
                <X size={18} />
              </button>
            </div>
          )}
          
          {/* Message Input */}
          <form onSubmit={sendMessage} style={{
            padding: '20px',
            borderTop: '1px solid rgba(168, 85, 247, 0.2)'
          }}>
            <div style={{
              display: 'flex',
              gap: '12px',
              background: '#1a1f2e',
              padding: '12px 16px',
              borderRadius: '12px',
              border: '1px solid rgba(168, 85, 247, 0.3)'
            }}>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#a855f7',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <Paperclip size={20} />
              </button>
              <input
                type="text"
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  handleTyping();
                }}
                placeholder={`Message #${currentChannel}`}
                className="input-glow"
                disabled={!connected}
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  color: '#e2e8f0',
                  fontSize: '15px',
                  outline: 'none'
                }}
              />
              <button
                type="submit"
                disabled={!connected}
                style={{
                  background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  color: 'white',
                  cursor: connected ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: '600',
                  fontSize: '14px',
                  boxShadow: '0 4px 12px rgba(168, 85, 247, 0.4)',
                  transition: 'transform 0.2s',
                  opacity: connected ? 1 : 0.5
                }}
                onMouseEnter={(e) => connected && (e.currentTarget.style.transform = 'scale(1.05)')}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                <Send size={16} />
                Send
              </button>
            </div>
          </form>
        </div>
        
        {/* Members Sidebar */}
        <div style={{
          width: '240px',
          background: 'linear-gradient(180deg, #151921 0%, #1a1f2e 100%)',
          borderLeft: '1px solid rgba(168, 85, 247, 0.2)',
          padding: '20px 12px',
          overflowY: 'auto'
        }}>
          <div style={{
            fontSize: '11px',
            fontWeight: '700',
            color: '#64748b',
            padding: '0 8px 12px',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            Online — {onlineUsers.length}
          </div>
          
          {onlineUsers.length === 0 ? (
            <div style={{
              textAlign: 'center',
              color: '#64748b',
              padding: '20px',
              fontSize: '13px',
              fontStyle: 'italic'
            }}>
              No other users online
            </div>
          ) : (
            onlineUsers.map((user, idx) => (
              <div
                key={idx}
                className="user-card"
                style={{
                  padding: '8px 12px',
                  marginBottom: '4px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  borderLeft: '3px solid transparent'
                }}
              >
                <div style={{ position: 'relative' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: user.color || '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: '700'
                  }}>
                    {user.avatar || user.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div style={{
                    position: 'absolute',
                    bottom: '-2px',
                    right: '-2px',
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: getStatusColor(user.status),
                    border: '2px solid #151921'
                  }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#e2e8f0',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {user.name}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default LostChat;
