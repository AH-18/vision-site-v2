export interface Course {
  id: string;
  title: string;
  desc: string;
}

export const COURSES: Course[] = [
  { id: "how-to-use", title: "How To Use The App", desc: "Get set up and post your first piece of content." },
  { id: "identity-setup", title: "Identity Setup", desc: "Find your voice, edge, and identity." },
  { id: "instagram-course", title: "Instagram Growth Course", desc: "Learn how to grow your page step by step." },
  { id: "tools-needed", title: "Tools Needed", desc: "The apps and gear that make this easy." },
];
