---
title: "When a Download Is Worth Keeping, Hide the Suggestion Instead"
seoTitle: "Keep Useful Downloads by Hiding Trayage Suggestions"
description: "Keep a useful download in place, hide its Trayage suggestion, and bring it back to review when you need it. Cleanup remains a separate choice."
date: 2026-12-11
category: Guides
draft: false
articleImage: assets/blog/hide-suggestions/review-installer.png
---

Not every file Trayage brings to your attention is a file you should remove.

An installer might be something you need for another Mac. A large archive could be an original export you want to retain. A document that has been sitting in Downloads for weeks might still belong to an ongoing project.

Sometimes the useful decision is simply to keep the file. **Hide this suggestion** lets you take it out of Trayage's review list while leaving the file where it is. You can bring the suggestion back later.

## Start with a file you recognize

Open Trayage's full review window and find something you know you want to keep. In this example, **ExampleApp.dmg** stands in for an installer you still need. Being an installer gives you a reason to check it; it does not tell you whether it is disposable.

Click the file's name to inspect its details. Opening a row for inspection is separate from checking its cleanup checkbox. You do not need to select a file for cleanup to decide that you want to keep it.

<figure>
<img src="{{ base }}assets/blog/hide-suggestions/review-installer.png" alt="Trayage's review window showing the sample ExampleApp.dmg installer and its details, with no files selected for cleanup." width="2724" height="1992" loading="eager" fetchpriority="high" decoding="async">
<figcaption>Trayage running with fabricated sample files in a separate Downloads folder. The installer is open for inspection; no cleanup checkboxes are selected. <a href="{{ base }}assets/blog/hide-suggestions/review-installer.png">View full-size screenshot.</a></figcaption>
</figure>

If the name alone is not enough, choose **Reveal in Finder** and check the file's location and context. You do not need to open or run an unfamiliar installer to decide whether to retain it.

If the file belongs somewhere else, you can move it to a more useful location in Finder yourself. Hiding a suggestion does not organize the file into another folder.

## Hide the suggestion and check the file

With the file's details open, scroll down to **Hide this suggestion**. It sits below **Reveal in Finder**.

<figure>
<img src="{{ base }}assets/blog/hide-suggestions/review-hide-controls.png" alt="Trayage's details pane for ExampleApp.dmg, scrolled to Reveal in Finder and Hide this suggestion, with zero files selected for cleanup." width="2724" height="1992" loading="lazy" decoding="async">
<figcaption>Use Reveal in Finder to inspect the file's location. Hide this suggestion removes it from review while keeping it in place. <a href="{{ base }}assets/blog/hide-suggestions/review-hide-controls.png">View full-size screenshot.</a></figcaption>
</figure>

Choose **Hide this suggestion**. Trayage removes that file from the review list. Check the same folder in Finder: the file is still there, with the same name and contents. Hiding the suggestion does not move it to Trash, rename it, or make it a hidden file in Finder.

Return to Trayage to continue with the remaining suggestions. You can stop here without performing any cleanup.

<figure>
<img src="{{ base }}assets/blog/hide-suggestions/review-after-hiding.png" alt="Trayage's review list after ExampleApp.dmg has been hidden, with the remaining sample downloads still available to inspect." width="2592" height="1860" loading="lazy" decoding="async">
<figcaption>The suggestion is gone from the review; the file has stayed in Downloads. No files have been moved to Trash. <a href="{{ base }}assets/blog/hide-suggestions/review-after-hiding.png">View full-size screenshot.</a></figcaption>
</figure>

## Know what Trayage remembers

Trayage remembers the hidden version of the file across reviews and app restarts. Refreshing the review does not, by itself, bring that unchanged file back.

That choice applies to the file version Trayage inspected. **Renamed, replaced, or changed files can appear again.** Hiding an installer is not a permanent rule to ignore every future download with a similar name, and it does not exclude all installers.

The file also still takes up space. Trayage's folder-size measurement includes hidden suggestions, so hiding one does not reduce the folder total or clear a [folder-size reminder]({{ base }}blog/trayage-folder-size-reminders-review-downloads/).

## Bring a hidden suggestion back

If you change your mind, keep the same folder selected in Trayage and open **Settings → Review**. Find **Hidden suggestions**.

Choose **Show in Review** beside the file you want to reconsider. **Restore All to Review** brings back all hidden suggestions for the current folder. Restoring a suggestion returns it to review; it does not select it for cleanup.

<figure>
<img src="{{ base }}assets/blog/hide-suggestions/restore-suggestion.png" alt="Trayage's Review settings showing ExampleApp.dmg under Hidden suggestions, with Show in Review and Restore All to Review controls." width="1864" height="1808" loading="lazy" decoding="async">
<figcaption>The sample installer is still listed under Hidden suggestions after restarting Trayage. Show in Review brings it back when you want to reconsider it. <a href="{{ base }}assets/blog/hide-suggestions/restore-suggestion.png">View full-size screenshot.</a></figcaption>
</figure>

You might do this after finishing a project or setting up the other Mac that needed the installer. The file can stay in Downloads until you are ready to make that decision.

## Keep, revisit, or remove

You do not need an empty Downloads folder to have a useful review. Work through a few files with three possible outcomes:

- **Keep:** You recognize the file and still need it. Hide its suggestion if you want it out of the review list.
- **Revisit:** You are not sure yet. Leave the file untouched. A [Finder tag can help you mark it for later review]({{ base }}blog/use-finder-tags-review-later-trayage/).
- **Remove:** You have checked the file and decided it is no longer needed. Select only that item for optional cleanup.

When cleanup is available, choose **Move to Trash…** and review the confirmation before proceeding. Trayage uses the system Trash and never empties it for you. Hiding a suggestion is a separate action and does not require a cleanup session.

For larger files, the [large-downloads guide]({{ base }}blog/review-large-mac-downloads-trayage/) offers questions to ask before deciding what stays. For archives, the [ZIP review guide]({{ base }}blog/review-zip-archives-mac-downloads/) helps you distinguish an original handoff from a copy you no longer need.

A good review can end with every file still in place. Knowing why you are keeping something is useful on its own.

[Download Trayage for Mac]({{ base }}download/) and review a few suggestions for free. Cleanup is optional, and you confirm what moves to Trash.
