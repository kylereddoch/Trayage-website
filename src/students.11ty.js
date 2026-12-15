import { audienceLanding } from './_lib/audience-landing.js';
const content = {
 key:'student', eyebrow:'For students using a Mac', headline:'Make room for class.', headlineEm:'Keep what matters.', intro:'Lecture recordings, project ZIPs, and repeat downloads can fill MacBook storage between terms. Trayage helps you review file sizes and keep the coursework you need.',
 routineTitle:'A Downloads review between terms.', routineIntro:'Keep the work you need first. Then look at the files worth checking.',
 steps:[
  {label:'Keep coursework', title:'Save your work.', text:'Move assignments, research, and lecture materials you still need into your course folders in Finder. Trayage reviews files; it does not sort them into class folders for you.'},
  {label:'Check repeats', title:'Compare copies.', text:'A syllabus or reading downloaded twice may be suggested as a possible duplicate. Check both names, contents, and locations before choosing a copy to remove.'},
  {label:'Review leftovers', title:'Look at large files.', text:'Lecture recordings and installers can take up several GB. Check whether you still need them for exams or offline work before moving any files to Trash.'}
 ],
 demoTitle:'Review a little at a time.', demoText:'Choose Downloads, use the Large files filter, and sort Largest first to find big recordings or project archives worth checking. Open or reveal a file before deciding.', guidePath:'blog/clean-up-mac-downloads/', guideLabel:'Read the Mac Downloads cleanup guide', questionsTitle:'Questions before you tidy up.',
 questions:[
  {question:'How can I clean up Downloads without losing schoolwork?',answer:'First move important coursework into a course folder and check that it opens. Then review possible duplicates, installers, and large or older files. Age alone does not mean a file is safe to remove.'},
  {question:'Does Trayage organize my assignments automatically?',answer:'No. Trayage helps you review files; it does not move assignments into course folders. Use Finder to organize the materials you want to keep.'},
  {question:'Does Trayage upload my coursework?',answer:'No filenames or file contents are uploaded for file analysis. Review happens on your Mac. The direct edition connects to its licensing provider for trial and license checks.'},
  {question:'Can I free up MacBook storage without deleting coursework?',answer:'Start with macOS Storage to see what is taking up space. Keep required coursework, then check replaceable installers, extra downloads, and recordings you no longer need. Moving coursework into another folder on the same disk organizes it but does not free disk space.'}
 ], closingTitle:'A clearer Downloads folder for the next term.', closingText:'Start with free file review, and keep every decision in your hands.'
};
export const data = { layout:'base.11ty.js', permalink:'/for-students/index.html', path:'for-students/', title:'Trayage for students', seoTitle:'Free Up MacBook Storage for School | Trayage', description:'Review large lecture recordings, repeat downloads, and installers taking up MacBook storage. Keep coursework you need and choose what moves to Trash.', landingPage:true, tags:['sitePages'], updated:'2026-12-15', faqs:content.questions.map(q=>[q.question,q.answer]) };
export default function(data) { return audienceLanding({...data, content}); }
