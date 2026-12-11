// English cues follow the order of each original B1 episode’s objects,
// dialogue options and first three plan items.
export const B1_FOCUSED_HELP = {
  1: {
    clues: ["Phone", "Diary", "Image from the dream"],
    prompt: "If you had the chance, what would you change about your life?",
    replies: [
      ["I’d choose a career that makes me happy.", "Then let’s explore the possibilities together."],
      ["I’d become more independent first.", "A place of your own would be a good start."],
      ["I’d help other people.", "Maybe we can start a project together later."],
    ],
    plans: ["Dream career", "A place of my own", "Good friends"],
  },
  2: {
    clues: ["Table", "Message", "Calendar"],
    prompt: "I’m unsure whether I can still trust him. What would you do in my place?",
    replies: [
      ["I’d talk to him calmly first.", "You’re right. I want to understand his side."],
      ["Give yourself time before deciding.", "That helps. I don’t have to react immediately."],
      ["I can come with you if you like.", "Thank you. I won’t feel alone then."],
    ],
    plans: ["Listen", "Go for a walk together", "Arrange to meet"],
  },
  3: {
    clues: ["Photo", "Notes", "Tools"],
    prompt: "What would you like to achieve in the next few months?",
    replies: [
      ["I’d like further training to improve my chances.", "A concrete timetable will help."],
      ["I’d like to gain practical experience first.", "Look for a suitable internship."],
      ["I’d like to live more independently.", "Plan your expenses to make that possible."],
    ],
    plans: ["Gather information", "Save money", "Make contacts"],
  },
  4: {
    clues: ["Apartment", "Shared flat", "Large apartment"],
    prompt: "Hello, Ms. Fischer speaking. Which listing interests you?",
    replies: [
      ["I’m interested in the small apartment. Is it still available?", "Yes, I’d be happy to show it to you."],
      ["I’m looking for a room in a shared flat because it’s cheaper.", "Then I’ll introduce you to the flatmates."],
      ["I like the large apartment, but it’s too expensive.", "I can show you the smaller one instead."],
    ],
    plans: ["Check rent including utilities", "Check transport links", "Check the deposit"],
  },
  5: {
    clues: ["Living room", "Kitchen", "Rental agreement"],
    prompt: "How do you like the apartment?",
    replies: [
      ["I like it. Could you have the water stain repaired?", "Of course. I’ll have the wall checked."],
      ["I’d like to read the rental agreement carefully first.", "That makes sense. Take it with you."],
      ["I’d like to know which additional costs are included.", "I’ll explain each cost."],
    ],
    plans: ["Document defects", "Review the agreement", "Arrange the handover"],
  },
  6: {
    clues: ["City", "Village", "Timetable"],
    prompt: "Where would you rather live?",
    replies: [
      ["I’d live in the city because I need short journeys.", "Then let’s look for a quiet street."],
      ["Nature matters more to me than city life.", "Then let’s check the bus connection."],
      ["I’d live on the outskirts to combine both.", "That would be a good compromise."],
    ],
    plans: ["Peace and quiet", "Short journeys", "Affordable rent"],
  },
  7: {
    clues: ["Vegetables", "Rice and spices", "Ready meal"],
    prompt: "What shall we eat today?",
    replies: [
      ["We could cook rice with vegetables.", "That sounds delicious and fits our budget."],
      ["I’d like to make something quick.", "Let’s pick a simple recipe."],
      ["We could cook together and eat the leftovers tomorrow.", "That saves time and money."],
    ],
    plans: ["Vegetables", "Rice", "Fruit"],
  },
  8: {
    clues: ["Appointment", "Note", "Insurance card"],
    prompt: "Good morning. How long have you had symptoms?",
    replies: [
      ["I’ve had headaches and slept badly for two days.", "Thank you for describing it precisely. We’ll examine you."],
      ["I’m very tired and worried.", "Please tell me more about your daily life."],
      ["I’ve written down my symptoms.", "Good. We can go through them together."],
    ],
    plans: ["Schedule breaks", "Get enough sleep", "Ask the doctor if symptoms continue"],
  },
  9: {
    clues: ["Shift schedule", "Study plan", "Invitation"],
    prompt: "You seem exhausted. How can we organise your working hours better?",
    replies: [
      ["Could we move my Thursday shift?", "We’ll look for a different shift together."],
      ["I need regular breaks so I can concentrate better.", "We’ll make sure they are in the schedule."],
      ["I want to finish my tasks on time and then stop working.", "A clear daily plan will help."],
    ],
    plans: ["Regular study time", "An evening off", "Physical activity"],
  },
  10: {
    clues: ["Phone", "Book", "Park"],
    prompt: "How would you like to unwind today?",
    replies: [
      ["I’ll turn off notifications and go for a walk.", "Then we can enjoy the walk."],
      ["I’d like to read for an hour without interruptions.", "I’ll wait until later to call."],
      ["I’ll leave my phone in my bag and meet friends.", "Then we can be fully present."],
    ],
    plans: ["Quiet time", "A walk", "Reading"],
  },
  11: {
    clues: ["Map", "Key", "Puzzle piece"],
    prompt: "How shall we divide the tasks?",
    replies: [
      ["Anna reads the map, David looks for the key, and I explain the clues.", "Good. Everyone has a clear task."],
      ["Let’s stay together and discuss each discovery.", "That way no clue gets lost."],
      ["Let’s search in pairs and meet at the fountain.", "Agreed. We’ll keep in touch."],
    ],
    plans: ["Collect clues", "Explain the route", "Bring the findings together"],
  },
  12: {
    clues: ["Map", "Signpost", "Weather"],
    prompt: "Should we stay on the marked trail?",
    replies: [
      ["Yes. Let’s follow the signs and stay together.", "Then we’ll reach the visitor centre."],
      ["We should compare the map with the signpost.", "They both point in the same direction."],
      ["If we’re unsure, let’s ask at the visitor centre.", "Good. We won’t take an unfamiliar shortcut."],
    ],
    plans: ["Follow the marked trail", "Keep the group together", "Check the weather"],
  },
  13: {
    clues: ["Plot", "Characters", "Music"],
    prompt: "How did you like the film?",
    replies: [
      ["The story was exciting because it felt believable.", "That’s a good reason to recommend it."],
      ["I liked the characters, although the ending was predictable.", "A balanced review is interesting."],
      ["I liked the music, but some scenes were too long.", "Then mention both points."],
    ],
    plans: ["Describe the plot", "Give reasons for my opinion", "Make a recommendation"],
  },
  14: {
    clues: ["Classroom", "Online course", "Study materials"],
    prompt: "Which way of learning suits your daily life?",
    replies: [
      ["I’d combine both because I want to stay flexible.", "Use in-person classes for conversations and online lessons for review."],
      ["I prefer a classroom course because I can ask questions.", "Then we’ll reserve a place."],
      ["I’d like to learn online to save travel time.", "Make sure you communicate with others regularly."],
    ],
    plans: ["Fixed study times", "Group work", "Digital exercises"],
  },
  15: {
    clues: ["Headset", "Laptop", "Email"],
    prompt: "We can’t hear you in the meeting. What happened?",
    replies: [
      ["My microphone doesn’t work. I’ll connect another one.", "Okay, we’ll wait a moment."],
      ["I’ll send the materials and rejoin the meeting shortly.", "Thank you. We can get started then."],
      ["Could we continue in chat for a moment?", "That’s a good temporary solution."],
    ],
    plans: ["Test the equipment", "Share the materials", "Schedule breaks"],
  },
  16: {
    clues: ["Exam date", "Study list", "Timer"],
    prompt: "What are you most worried about right now?",
    replies: [
      ["I’m afraid I won’t find the words when I speak.", "Let’s practise short conversations in everyday situations."],
      ["I don’t know how to organise my time.", "Let’s make a clear plan."],
      ["I’d like to react more calmly when I make mistakes.", "Mistakes are part of learning."],
    ],
    plans: ["Find a speaking partner", "Do a short review", "Plan breaks"],
  },
  17: {
    clues: ["ID", "Proof of residence", "Form"],
    prompt: "Hello, how can I help you?",
    replies: [
      ["I’d like to register my new address.", "Please show me the documents."],
      ["I have an appointment but I’m unsure about one field.", "I’m happy to explain that field."],
      ["Could you tell me whether anything is missing?", "Let’s check the documents together."],
    ],
    plans: ["Enter Lukas Weber’s name", "Check the new address", "Enter the date"],
  },
  18: {
    clues: ["IT stand", "Technology stand", "Social project"],
    prompt: "What matters most to you in your future career?",
    replies: [
      ["I’d like to work creatively and solve problems.", "Then check out the technical opportunities."],
      ["I’d like to work in a team and gain practical experience.", "An internship would be a good start."],
      ["I’d like to do something that helps others.", "Then look into community projects."],
    ],
    plans: ["Compare careers", "List my skills", "Look for an internship"],
  },
  19: {
    clues: ["CV", "Invitation", "Notes"],
    prompt: "Why would you like to work with us?",
    replies: [
      ["I’m interested in your projects because I want to take responsibility.", "That fits our way of working. Tell us more."],
      ["I enjoy teamwork and want to learn new things.", "What experience do you bring?"],
      ["I want to develop my skills and contribute to your success.", "Thank you. We’ll discuss the next steps."],
    ],
    plans: ["Give an example of a strength", "Explain my motivation", "Ask a follow-up question"],
  },
  20: {
    clues: ["Vocational training", "Further training", "Internship"],
    prompt: "Which path might suit you?",
    replies: [
      ["I’d like to do an internship first to get to know the profession.", "Then you’ll gain practical experience."],
      ["Vocational training makes sense because I want a qualification.", "Find out about the entry requirements."],
      ["I’d like further training to deepen my knowledge.", "Compare the content and costs."],
    ],
    plans: ["Check the requirements", "Book an advice appointment", "Note the application deadline"],
  },
  21: {
    clues: ["Cleaning rota", "Household budget", "Key"],
    prompt: "How can we prevent one person from doing everything?",
    replies: [
      ["We could rotate the chores every week.", "Then it stays fair."],
      ["Everyone takes a task that fits their schedule.", "That’s flexible if everyone takes part."],
      ["We should discuss whether the rules work on a regular basis.", "That way we can solve problems early."],
    ],
    plans: ["Share out the chores", "Discuss costs", "Respect privacy"],
  },
  22: {
    clues: ["Message", "Calendar", "Café"],
    prompt: "It’s important to me that we can rely on each other.",
    replies: [
      ["I’m sorry. I should have let you know earlier.", "Thank you for understanding."],
      ["I understand you’re disappointed. Can we find a new time?", "Yes, let’s plan together."],
      ["Our friendship matters to me. I’d like to communicate better.", "That’s what I want too."],
    ],
    plans: ["Let others know in good time", "Listen", "Arrange meetings together"],
  },
  24: {
    clues: ["Secondhand furniture", "Tools for hire", "New goods"],
    prompt: "How should we equip the workshop?",
    replies: [
      ["Let’s buy used furniture and borrow tools.", "That saves money and resources."],
      ["Let’s repair what we already have first.", "Then we’ll need fewer new products."],
      ["Let’s buy only what we really need.", "Good. Let’s make a short list."],
    ],
    plans: ["Use secondhand furniture", "Borrow tools", "Get repair supplies"],
  },
  25: {
    clues: ["Parcel", "Order", "Photo"],
    prompt: "Hello, how can we help?",
    replies: [
      ["The shelf arrived damaged. I’d like a replacement.", "Please send a photo and the order number."],
      ["I’d like to know what my return options are.", "We’ll explain the process for this order."],
      ["Could you send me written confirmation?", "Of course. We’ll send the information by email."],
    ],
    plans: ["Provide the order number", "Describe the damage", "Confirm the solution in writing"],
  },
  26: {
    clues: ["Departure board", "Replacement bus", "Ticket"],
    prompt: "What’s the best way to get to the workshop now?",
    replies: [
      ["Let’s ask at the ticket counter for the next connection.", "Then we’ll also know what happens with our ticket."],
      ["We could take the replacement bus if our ticket is valid.", "Let’s confirm that first."],
      ["Let’s notify the workshop of the delay and look at alternatives.", "Good. Then they won’t wait for nothing."],
    ],
    plans: ["Confirm the alternative", "Check the arrival time", "Let the workshop know"],
  },
  27: {
    clues: ["Collection point", "Bike rack", "Workshop"],
    prompt: "Which activity should we start with together?",
    replies: [
      ["We could organise a repair and swap day.", "Then let’s ask the neighbours about tools."],
      ["I’d suggest an activity about sorting waste.", "Let’s create easy-to-understand instructions."],
      ["We should encourage more people to cycle and save energy.", "Then let’s collect practical ideas."],
    ],
    plans: ["Organise a swap", "Sort waste", "Organise a cycling activity"],
  },
  28: {
    clues: ["Diary", "Project plan", "Stage"],
    prompt: "What would you like to say to everyone today?",
    replies: [
      ["If we work together, we can make everyday life more climate-friendly.", "That’s a lovely message for the neighbourhood."],
      ["I’ve learned that small decisions can bring about big changes.", "And today we can see the result."],
      ["I’d like to thank everyone who supported me.", "We’re looking forward to the next project together."],
    ],
    plans: ["Keep learning", "Support the neighbours", "Consume more consciously"],
  },
};
