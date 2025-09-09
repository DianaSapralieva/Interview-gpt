'use client';

import { useState, useRef, useEffect } from 'react';
import { fetchOpenAIResponse } from '../utils/fetchOpenAIResponse';
import Image from 'next/image';
import MarkdownRenderer from './MarkdownRenderer';

type ChatProps = {
  initialText?: string;
  interviewData: {
    resumeText?: string;
    jobDescriptionText: string;
    interviewType: string;
    payment: string;
  }
};

const userAuthor = {
  username: 'User',
  id: 1,
  avatarUrl: '/user-avatar.jpg',
};

const aiAuthor = {
  username: 'Bob The Interviewer',
  id: 2,
  avatarUrl: '/bob.jpg',
};

type Message = {
  author: {
    username: string;
    id: number;
    avatarUrl: string;
  }
  text: string;
  type: string;
  timestamp: number;
}

type aiMessage = {
  role: string;
  content: string;
}

const Chat: React.FC<ChatProps> = ({ initialText, interviewData }) => {
  const [input, setInput] = useState('');
  const { resumeText, jobDescriptionText, interviewType, payment } = interviewData;
  console.log('payment:', payment);
  const initialMessage = {
    author: aiAuthor,
    text: initialText ?? 'Hello, I am Bob the Interviewer. How can I help you?',
    type: 'text',
    timestamp: +new Date(),
  };
  const resumeMessage = {
    role: 'system',
    content: `You act as an interviewer. 
    I will be the candidate and you will ask me the interview questions for the position position.
     I want you to only reply as the interviewer. Do not write all the conservation at once. 
     I want you to only do the interview with me. Ask me the questions and wait for my answers.
      Do not write explanations. 
      Ask me the questions one by one like an interviewer does and wait for my answers.
------------
INTERVIEW TYPE: ${interviewType}
------------
PAYMENT: ${payment}
------------
RESUME: ${resumeText}
------------
JOB DESCRIPTION: ${jobDescriptionText}
------------`
  };
  const initialAiMessage = {
    role: 'assistant',
    content: initialText ?? 'Hello, I am Bob the Interviewer. How can I help you?',
  };
  const [chatMessages, setChatMessages] = useState<Message[]>([initialMessage]);
  const [aiMessages, setAiMessages] = useState<aiMessage[]>([resumeMessage, initialAiMessage]);
  const chatContainer = useRef<HTMLDivElement>(null);

  const scroll = () => {
    const { offsetHeight, scrollHeight, scrollTop } = chatContainer.current as HTMLDivElement
    if (scrollHeight >= scrollTop + offsetHeight) {
      chatContainer.current?.scrollTo(0, scrollHeight + 200)
    }
  }

  useEffect(() => {
    scroll();
  }, [chatMessages]);

  const handleOnSendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const message = e.currentTarget['input-field'].value;
    setInput('');

    setChatMessages(messages => [...messages, {
      author: userAuthor,
      text: message,
      type: 'text',
      timestamp: +new Date()
    }, {
      author: aiAuthor,
      text: '...',
      type: 'text',
      timestamp: +new Date()
    }]);

    const messageToSend = [...aiMessages, {role: 'user', content: message }];

    const response = await fetchOpenAIResponse(
      messageToSend, 
      (msg) => setChatMessages(messages => 
        [...messages.slice(0, messages.length-1), {
          author: aiAuthor,
          text: msg,
          type: 'text',
          timestamp: +new Date()
        }]
      )
    );
    setAiMessages(messages => [...messages, {role: 'user', content: message }, {role: 'assistant', content: response }]);
  }

  const renderResponse = () => {
    return (
      <div ref={chatContainer} className="response">
        {chatMessages.map((m, index) => (
          <div key={index} className={`chat-line ${m.author.username === 'User' ? 'user-chat' : 'ai-chat'}`}>
            <Image className="avatar" alt="avatar" src={m.author.avatarUrl} width={40} height={40} />
            <div className="flex-1 ml-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold text-white/80 text-sm">
                  {m.author.username}
                </span>
                <span className="text-xs text-white/50">
                  {new Date(m.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <div className="message">
                <MarkdownRenderer>{m.text}</MarkdownRenderer>
              </div>
              {index < chatMessages.length-1 && <div className="horizontal-line"/>}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="chat">
      {renderResponse()}
      <form onSubmit={handleOnSendMessage} className="chat-form">
        <input 
          name="input-field" 
          type="text" 
          placeholder="Type your answer here..." 
          onChange={(e) => setInput(e.target.value)} 
          value={input}
          className="pr-16"
        />
        <button type="submit" className="send-button" />
      </form>
    </div>
  );
}

export default Chat;