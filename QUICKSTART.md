# AI Diary Service - Quick Start Guide

## 🎯 What This Is

An AI-powered diary application where you:
1. Chat with an AI assistant about your day
2. AI automatically generates a diary entry from the conversation
3. AI creates a watercolor illustration for your diary
4. View all your diaries in a beautiful calendar

---

## ⚡ Quick Start (30 seconds)

### 1. Verify APIs are working
```bash
node test-api.js
```
Expected output:
```
✅ Supabase connected successfully
✅ OpenAI connected successfully
🎉 All tests passed!
```

### 2. Start the development server
```bash
npm run dev
```
Server runs at: http://localhost:3000

### 3. Open in browser
Visit: http://localhost:3000

---

## 🎮 How to Use

### Creating Your First Diary

1. **Calendar Page (Homepage)**
   - You'll see a monthly calendar
   - Click the floating **[+]** button in the bottom-right

2. **Chat Page**
   - Type your message about your day
   - Press **Enter** to send (Shift+Enter for new line)
   - AI will respond and ask questions
   - Have a 2-3 message conversation

3. **End the Chat**
   - Click **"대화 종료"** button in the top-right
   - Wait ~40 seconds while AI:
     - Writes your diary (10 sec)
     - Creates an illustration (30 sec)

4. **Preview & Save**
   - Review the generated diary and image
   - Edit the text if needed
   - Click **"저장하기"** to save
   - You'll return to the calendar with your new entry!

---

## 🎨 What You'll See

### Calendar Page
- Monthly grid showing all your diaries
- Thumbnails of diary images
- Empty dates show just the number
- Navigate months with ← → buttons

### Chat Page
- Clean chat interface
- Your messages on the right (burgundy)
- AI messages on the left (light gray)
- Typing indicator when AI is thinking

### Preview Page
- Large image display (1024x1024 watercolor style)
- Editable diary text (200-400 characters)
- Character counter
- Save button

---

## 🧪 Testing Checklist

After starting the app, try these:

### Basic Flow
- [ ] Homepage loads showing calendar
- [ ] Click [+] button → redirects to /chat
- [ ] Send a message → AI responds in 2-5 seconds
- [ ] Send 2-3 more messages
- [ ] Click "대화 종료"
- [ ] Wait for loading screen (~40 seconds)
- [ ] See preview with image and diary text
- [ ] Click "저장하기"
- [ ] Return to calendar with new diary visible

### Error Handling
- [ ] Try sending empty message → button should be disabled
- [ ] Disconnect internet during message → error toast appears
- [ ] Refresh during chat → session recovers

### UI/UX
- [ ] Message list auto-scrolls to bottom
- [ ] Typing indicator appears during AI response
- [ ] Calendar cells have hover effect
- [ ] All buttons have loading states
- [ ] Toast notifications for errors

---

## 🛠️ Troubleshooting

### "Supabase connection failed"
- Check `.env.local` file exists
- Verify `NEXT_PUBLIC_SUPABASE_URL` is correct
- Verify `NEXT_PUBLIC_SUPABASE_ANON_KEY` is correct
- Run: `node test-api.js` to diagnose

### "OpenAI connection failed"
- Check `OPENAI_API_KEY` in `.env.local`
- Verify API key is valid (starts with `sk-`)
- Check OpenAI account has credits
- Run: `node test-api.js` to diagnose

### Page won't load / Compilation errors
```bash
# Kill the dev server
# Press Ctrl+C

# Clear cache and restart
rm -rf .next
npm run dev
```

### Database errors
- Check Supabase dashboard: https://supabase.com/dashboard
- Verify tables exist: `chat_sessions`, `chat_messages`, `diaries`
- Check table structure matches migration file

### Image generation fails
- DALL-E 3 can fail due to content policy
- Retry with different conversation topics
- Check OpenAI account status

---

## 📊 System Requirements

### Minimum
- Node.js 18+
- npm 9+
- Modern browser (Chrome, Firefox, Safari)
- Internet connection

### API Requirements
- Supabase account (free tier OK)
- OpenAI API key with GPT-4 Mini and DALL-E 3 access
- ~$0.05 per complete diary cycle

---

## 🔑 Environment Variables Reference

Required in `.env.local`:

```env
# Supabase (from https://supabase.com/dashboard)
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...

# OpenAI (from https://platform.openai.com/api-keys)
OPENAI_API_KEY=sk-proj-...
```

---

## 💰 Cost Estimate

Per diary entry:
- **GPT-4 Mini** (conversation + diary generation): ~$0.001
- **DALL-E 3** (1024x1024 standard): ~$0.04
- **Supabase**: Free tier (50,000 rows)

**Total per diary**: ~$0.041

100 diaries/month = ~$4.10/month

---

## 🚀 Performance Metrics

Typical timings:
- **Page load**: 1-2 seconds
- **AI message response**: 2-5 seconds
- **Diary generation**: 8-12 seconds
- **Image generation**: 20-35 seconds
- **Save and redirect**: <1 second

**Total time per diary**: ~40-50 seconds

---

## 📱 Mobile Support

Current status:
- ✅ Calendar works on mobile
- ✅ Chat interface is usable
- ⚠️ Not fully optimized for small screens
- ⚠️ Image preview may need scrolling

Recommended: Use on tablet or desktop for best experience.

---

## 🎯 Feature Highlights

### What Works Now
- ✅ End-to-end diary creation flow
- ✅ GPT-4 Mini conversational AI
- ✅ DALL-E 3 image generation
- ✅ Calendar view with thumbnails
- ✅ Data persistence in Supabase
- ✅ Error handling and loading states
- ✅ Responsive design
- ✅ Korean language support

### Coming Soon
- 🔄 Diary editing
- 🔄 Diary deletion
- 🔄 Image regeneration
- 🔄 Search and filter
- 🔄 Dark mode
- 🔄 User authentication

---

## 📚 Learn More

### Architecture
- Built with **Feature-Sliced Design** (FSD)
- See `CLAUDE.md` for architecture details
- See `IMPLEMENTATION.md` for full documentation

### Tech Stack
- **Next.js 16** - React framework
- **Supabase** - Database and backend
- **OpenAI** - AI models (GPT-4 Mini + DALL-E 3)
- **Shadcn UI** - UI components
- **React Query** - Data fetching
- **Zustand** - State management

### File Structure
```
src/
├── app/           # Routes (/, /chat, /preview)
├── pages/         # Page components
├── widgets/       # UI blocks (calendar, messages)
├── features/      # User actions (send message, save diary)
├── entities/      # Data models (diary, session, message)
└── shared/        # Common code (API clients, utilities)
```

---

## 🆘 Getting Help

### Check These First
1. Run `node test-api.js` - are both APIs working?
2. Check browser console - any errors?
3. Check terminal - any compilation errors?
4. Check `.env.local` - all variables set?

### Common Issues
- **"Session not found"** → Refresh the page
- **"Failed to generate diary"** → Check OpenAI credits
- **"Network error"** → Check internet connection
- **"Slow image generation"** → Normal, DALL-E takes 20-30s

### Debug Mode
```bash
# See all API calls in browser console
# Open DevTools (F12) → Console tab
# Look for logs starting with:
# - "Creating session..."
# - "Sending message..."
# - "Generating diary..."
```

---

## ✅ Success Criteria

You'll know it's working when:
1. ✅ Calendar page loads without errors
2. ✅ Can click [+] and navigate to chat
3. ✅ Can send messages and get AI replies
4. ✅ Can end chat and see loading screen
5. ✅ See generated image and diary text
6. ✅ Can save and see diary in calendar

If all these work: **🎉 Congratulations! Your AI diary is running!**

---

## 🎓 Next Steps

After confirming everything works:

1. **Try different conversations**
   - Happy moments
   - Challenges
   - Daily routines
   - Future plans

2. **Experiment with diary editing**
   - In preview page, edit the text
   - Save and see your edits

3. **Build up your diary collection**
   - Create diaries for different dates
   - Fill up the calendar

4. **Provide feedback**
   - What features do you want?
   - What's confusing?
   - What's delightful?

---

## 🎉 You're Ready!

Everything is set up and tested. Just run:

```bash
npm run dev
```

Then visit: **http://localhost:3000**

Have fun creating AI-powered diaries! 📝✨

---

**Need help?** Check `IMPLEMENTATION.md` for detailed documentation.
**Want to understand the code?** Read `CLAUDE.md` for architecture guide.
