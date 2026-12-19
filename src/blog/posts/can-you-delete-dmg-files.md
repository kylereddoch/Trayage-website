---
title: Can you delete DMG files after installing a Mac app?
seoTitle: Can You Delete DMG and PKG Files on Mac? — Trayage
description: Check that your Mac app works after you eject the DMG. Learn when to delete the disk image and what to check before removing a PKG installer.
date: 2026-10-06
updated: 2026-12-18
articleImage: assets/blog/dmg-installation.svg
---
**You can usually delete a downloaded DMG after the app has been installed successfully.** First, check that you are opening an installed copy of the app and that the disk image does not hold anything else you need.

A `.dmg` file is a disk image. Opening it mounts a volume that can contain an app, an installer, or other files. The downloaded DMG, its mounted volume, and an app copied into Applications are distinct things.

If your MacBook is running low on storage, finished installers are worth checking. Removing an installer you no longer need can help make room while keeping the installed app.

<figure>
  <img src="{{ base }}assets/blog/dmg-installation.svg" width="1200" height="630" alt="A DMG in Downloads and the installed app in Applications are separate items. Finish installation, eject the image, then open the installed app." decoding="async">
  <figcaption>A common app installation workflow. Follow the developer’s instructions when an installer uses a different process.</figcaption>
</figure>

## Check that installation is finished

Many Mac apps arrive in a disk image with an instruction to drag the app into Applications. Others provide an installer package with its own steps. Follow the developer’s instructions; opening a DMG by itself does not necessarily install anything. Apple describes this process in its [guide to installing apps from the internet](https://support.apple.com/guide/mac-help/install-and-uninstall-other-apps-mh35835/mac).

Before you remove the download:

1. Finish copying the app or running its installer.
2. Quit the app if it is open.
3. In Finder, eject the mounted disk image using the eject control beside its volume in the sidebar. If macOS says it is in use, close any app or file using it and try again.
4. Open Applications and launch the installed app from there.
5. Check that it starts and that the features you need work.

Opening the installed copy after ejecting the image is a useful check that you were not relying on an app running from the mounted image. If installation fails or the app only works with the image mounted, keep the DMG while you investigate.

## Ejecting and deleting do different jobs

Ejecting unmounts the volume. The downloaded `.dmg` file can still be sitting in Downloads afterward.

Once you have verified the app and decided you no longer need the installer, select the DMG in Finder and move it to Trash. That does not remove a separate app you already installed in Applications.

If you moved the wrong file and it remains in Trash, select it there and choose File → Put Back. Review Trash before emptying it. See Apple’s [file deletion and recovery instructions](https://support.apple.com/guide/mac-help/delete-files-and-folders-on-mac-mchlp1093/mac) for details.

## Can I delete a downloaded PKG after installing it?

Usually, yes. For example, if you downloaded a printer driver as a `.pkg`, finish setup and print a test page. If it works and you can get the same installer again, you can move the downloaded package to Trash. Keep a copy if you may need that version to reinstall offline or roll back an update.

Trayage checks for a similarly named app in Applications only for DMG files. A PKG can still appear in your review because of its age or size. Trayage can’t tell you whether the driver works.

## When it makes sense to keep a DMG

Before focusing on space, decide whether you will need the disk image again.

Some disk images are worth keeping. Examples include:

- **An installer you may need offline.** Store it in a clearly named archive rather than leaving it mixed into Downloads.
- **A particular version you depend on.** Check whether you can download that version again before discarding your copy.
- **An image containing your own files.** A DMG can hold documents, backups, or an encrypted collection of files. It is not always an app installer.
- **An installation you have not verified.** Resolve missing files, failed setup steps, or unexpected behavior first.

The extension tells you the file format. What is inside—and whether you need it—is what determines whether you should keep it.

## When deleting a DMG frees storage space

Ejecting a disk image leaves the downloaded file on your Mac. Moving that file to Trash also keeps it on the disk until Trash is emptied. Review its contents before emptying it yourself; Trayage does not do that step.

A large installer can be a useful cleanup candidate, but its displayed size is not a guarantee of the exact space recovered. Check macOS Storage afterward rather than adding up file sizes. Apple explains the Trash step in its [guide to freeing Mac storage](https://support.apple.com/en-us/102624).

{% for storagePost in collections.posts %}{% if storagePost.data.path == "blog/free-up-space-on-mac/" and not storagePost.data.noindex %}
For help finding the cause of a nearly full disk, start with [how to free up space on your Mac]({{ base }}{{ storagePost.data.path }}).
{% endif %}{% endfor %}

## How Trayage helps you spot old installers

Trayage gathers disk images for review and checks for a similarly named app in Applications. That is a useful clue that you might be finished with an installer, but it does not verify the app’s version, contents, or working state.

Use the suggestion to find the candidate, reveal it in Finder, and do the installation check above. When you choose files for cleanup, Trayage asks for confirmation before moving them to Trash. It never empties the Trash.

If you are reviewing more than installers, the [Downloads cleanup guide]({{ base }}blog/clean-up-mac-downloads/) covers a broader routine for important documents, possible duplicates, and larger files.
