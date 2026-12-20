# Product and interface

People Memory helps answer a simple question before a conversation. What did we talk about last time?

## Finding a conversation

The [People screen](../app/index.tsx) starts with starred people first in alphabetical order. Each row previews the most recent conversation. If a search matches a note, the preview shows the matching note and opening the profile carries the query into history. The search also checks names, relationship, description, phone, email, birthday and tag names.

[Profiles](../app/person.tsx) put contact information above a timeline. A person can have several conversations with the same tag. Filtering by a tag narrows that person's history, while renaming it updates the shared vocabulary across profiles.

## Capturing context

[Contact import](../src/contacts.ts) starts with an explicit tap. A selected contact supplies an editable name, first phone number and first email address. Users can also enter everything manually. A matching name, phone or email prompts a duplicate warning before saving.

[Recording a conversation](../app/record.tsx) requires only the note body. The date and time can be adjusted when entering older conversations. History uses the conversation time, so entering an older note today keeps the most recent interaction at the top.

## Visual language

[Shared controls](../src/ui.tsx) use a warm paper background, white cards, olive actions and rose tags. Initials stand in for missing photos. The star has its own touch target. Long presses and visible delete buttons both require confirmation.

## iPhone screenshots

These captures show version 1.0.0 running in Expo Go with fictional contacts and notes. The blue floating control belongs to Expo Go.

### People and favourites

| All people | Starred first | Starred only |
| :---: | :---: | :---: |
| ![People before starring a profile](screenshots/people.jpeg) | ![Starred profiles above everyone else](screenshots/people-starred.jpeg) | ![Filtered list showing only starred profiles](screenshots/starred-filter.jpeg) |

### Profiles and conversations

| Add a person | Browse history | Record a conversation |
| :---: | :---: | :---: |
| ![Import a contact or fill in a new profile](screenshots/add-person.jpeg) | ![Profile with its conversation timeline](screenshots/profile.jpeg) | ![New conversation with editable time and tags](screenshots/record-conversation.jpeg) |

### Device access

| PIN lock | Settings |
| :---: | :---: |
| <img src="screenshots/pin-lock.jpeg" alt="Locked notebook with an empty PIN field" width="270"> | <img src="screenshots/settings.jpeg" alt="Version 1.0.0 and PIN settings" width="270"> |
