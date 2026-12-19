import { audienceLanding } from './_lib/audience-landing.js';
const content = {
 key:'developer', eyebrow:'For developers using a Mac', headline:'Less installer clutter.', headlineEm:'More room to build.', intro:'SDK archives, DMG installers, and repeat downloads can consume Mac storage between projects. Trayage helps you review file sizes and keep the versions your work needs.',
 routineTitle:'Review downloads without breaking your setup.', routineIntro:'A file extension or a matching app name is a clue, not a deletion rule.',
 steps:[
  {label:'Verify the install',title:'Check the app.',text:'For a downloaded DMG, eject the mounted image and confirm the installed app opens from Applications. Keep the image while investigating an incomplete install.'},
  {label:'Keep the version',title:'Archive what matters.',text:'An older installer or SDK may be needed for a specific project, an offline setup, or a version that is hard to obtain again. Move it to an archive in Finder if you need it.'},
  {label:'Compare downloads',title:'Review the repeats.',text:'Trayage flags likely repeat downloads for review. Compare names, versions, and locations; matching content does not mean both copies are unnecessary.'}
 ],
 demoTitle:'Find large downloads worth checking.', demoText:'Use the Large files filter and sort Largest first to review SDK archives and installers. For DMGs, a similarly named app in Applications can prompt an installer suggestion, but it does not verify the installed version.', guidePath:'blog/can-you-delete-dmg-files/', guideLabel:'Read the guide to DMG files', questionsTitle:'Before removing an installer.',
 questions:[
  {question:'Can I delete a DMG after installing a Mac app?',answer:'Often, once the installed app works without the mounted disk image and you no longer need the installer. Keep it if you need the version offline, cannot obtain it again, or have not verified the installation.'},
  {question:'Does Trayage clean developer caches or search my whole disk?',answer:'No. Trayage reviews files directly inside Downloads or another selected folder. It is not a whole-disk cleaner, package manager, or developer cache cleaner.'},
  {question:'Are duplicate matches always safe to remove?',answer:'No. Trayage compares likely duplicates locally by default. Even identical files may be needed in different locations. Check project requirements and review each copy before cleanup.'},
  {question:'Will moving SDK archives out of Downloads free disk space?',answer:'Moving them to another folder on the same disk will not free space. You can review copies you no longer need, or move archives to another storage device and verify the destination before removing the originals. Keep required versions and a separate backup. Files in Trash continue to use space until you empty it.'}
 ], closingTitle:'Give Downloads a closer look.', closingText:'Review installers and possible repeat downloads on your Mac. You stay in control.'
};
export const data = { layout:'base.11ty.js', permalink:'/for-developers/index.html', path:'for-developers/', title:'Trayage for Mac developers', seoTitle:'Free Up Mac Storage: Review Developer Downloads | Trayage', description:'Review large SDK archives, old DMG installers, and repeat downloads taking up Mac storage. Keep required versions and leave project caches alone.', landingPage:true, tags:['sitePages'], updated:'2026-12-18', faqs:content.questions.map(q=>[q.question,q.answer]) };
export default function(data) { return audienceLanding({...data, content}); }
