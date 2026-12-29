# Луугийн хугацаа / Dragon's Deadline

Оффисын хамтрагчид чинь баатар болдог пиксел RPG. Монгол, англи хэлтэй.

A pixel RPG in Mongolian and English where your office colleagues become heroes. Explore four areas, fight in turns with swords, bows, magic and potions, level up, buy gear, and become friends (or more, if the player chooses) at the campfire.

It is a static page with no build step. Open `index.html` from any web server. Progress is saved in the browser.

## Put your own colleagues in

Edit `characters.js`: names, jobs, looks and campfire conversations. The site is public, so use nicknames unless people have agreed to appear. Delete the `love` line for anyone who should only ever be a friend.

Monsters, items, prices, powers and maps are in `data.js`.

## Play together

Menu, Play together opens a room for up to three friends. Each one plays a colleague: they walk around the same map and choose that hero's moves in battle. The host leads the way and keeps the save.

Players connect directly to each other with [PeerJS](https://peerjs.com) (MIT, in `vendor/`). Its free public server is contacted only to make the connection, when someone opens or joins a room. Some company networks block this.
