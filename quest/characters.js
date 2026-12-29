// THE HEROES. Edit this file to put your own colleagues in the game.
//
// Texts are pairs: ['Mongolian', 'English'].
//   name    shown everywhere
//   job     their job at the office
//   cls     what they become in the fantasy world
//   talks   three campfire conversations. Each one is
//             [what they say, [answer, their reply, friendship points], [answer, reply, points], ...]
// Looks: skin, hair, cloth are colours. style: short | bob | long | bun. gear: helm | hat | hood | horns | band | none
// body: 'm' or 'f'. beard and glasses: true or leave out. style can also be spiky | braid.
//
//   love    the reply if the player asks to be more than friends, once friendship is full.
//           It is always the player's choice. Delete this line for anyone who should only
//           ever be a friend, and keep it for a real person only if they said yes to it.
//
// Keep the keys (boss, it, acc ...). Powers and starting numbers are in data.js.
// This site is public, so use nicknames unless people have agreed to appear.
const HEROES = {
  me: { name: ['Шинэ ажилтан', 'New hire'], job: ['Анхны өдөр', 'First day'], cls: ['Сэлэмчин', 'Swordsman'],
    skin: '#f0c19c', hair: '#5a2e1c', cloth: '#2f6fb3', style: 'spiky', gear: 'band', body: 'm' },
  boss: { name: ['Тэмүү', 'Temuu'], job: ['Захирал', 'Director'], cls: ['Паладин', 'Paladin'],
    skin: '#d99a72', hair: '#5c5a63', cloth: '#c9a227', style: 'short', body: 'm', gear: 'helm', beard: true,
    love: ['Би үүнд хурал зарлахгүй. Хариулт минь: тийм.', "I won't call a meeting about this. My answer is yes."],
    talks: [
      [['Таван минут байна уу? Хуаранд хурал хийх үү гэж бодлоо.', 'Got five minutes? I was thinking of holding a camp meeting.'],
        [['Гал тойроод суучихъя, хурал биш.', "Let's just sit by the fire. No meeting."], ['...Сүүлд хэзээ зүгээр суусан минь санахгүй байна.', "...I can't remember when I last just sat."], 8],
        [['За, хэлэлцэх асуудал юу вэ?', "Sure. What's on the agenda?"], ['Нэгдүгээрт: хэлэлцэх асуудлаа тодорхойлох.', 'Item one: deciding the agenda.'], 5],
        [['Би унтлаа.', "I'm asleep."], ['Маргааш үргэлжлүүлнэ.', "We'll continue tomorrow."], 1]],
      [['Би анх чам шиг шинэ ажилтан байсан. Эхний өдөр принтер шатаасан.', 'I was a new hire once. I set a printer on fire on day one.'],
        [['Тэгээд яаж захирал болсон юм бэ?', 'So how did you become director?'], ['Бүгд надад тусалсан болохоор. Би одоо буцааж өгөх ёстой.', 'Because people helped me. Now I owe it back.'], 9],
        [['Би бол принтерт хүрээгүй шүү.', "I haven't touched a printer yet."], ['Ухаалаг хүн.', 'Wise.'], 6]],
      [['Луу надаас эхлээд чамайг авна гэвэл би урд нь зогсоно.', "If the dragon comes for you, it goes through me first."],
        [['Бид хамтдаа зогсоно.', 'We stand together.'], ['Тийм ээ. Багаараа.', 'Yes. As a team.'], 10],
        [['Үүнийг хурлын тэмдэглэлд бичих үү?', 'Shall I put that in the minutes?'], ['Бич. Тод үсгээр.', 'Do. In bold.'], 9]]] },
  hr: { name: ['Туяа', 'Tuya'], job: ['Хүний нөөц', 'HR'], cls: ['Эмч', 'Healer'],
    skin: '#c98a62', hair: '#7a3a1e', cloth: '#f3efe4', style: 'long', body: 'f', gear: 'none',
    love: ['Энэ удаад чи надад нууцаа хэллээ. Миний нууц ч яг адилхан.', "This time you told me a secret. Mine is exactly the same."],
    talks: [
      [['Цай уух уу? Аяга арван хоёр авчирсан.', 'Tea? I brought twelve cups.'],
        [['Ууя. Чи өөрөө яаж байна?', 'Yes please. And how are you doing?'], ['Надаас хэн ч тэгж асуудаггүй юм.', 'Nobody ever asks me that.'], 8],
        [['Яагаад арван хоёр?', 'Why twelve?'], ['Гэнэт хүн ирвэл яах вэ!', 'What if someone drops by!'], 5],
        [['Цайнаас илүү эм хэрэгтэй.', "I'd rather have a potion."], ['Цай бол эм.', 'Tea is a potion.'], 3]],
      [['Би бүх хүний төрсөн өдрийг цээжээр мэднэ. Минийхийг хэн ч мэдэхгүй.', "I know everyone's birthday by heart. Nobody knows mine."],
        [['Хэзээ вэ? Бичээд авъя.', "When is it? I'm writing it down."], ['Маргааш. ...Инээх хэрэггүй!', "Tomorrow. ...Don't laugh!"], 9],
        [['Хаяг тараах хэрэгтэй байх.', 'You should send a memo.'], ['Би л тэр захидлыг бичдэг хүн шүү дээ.', "I'm the one who writes the memos."], 5]],
      [['Хүмүүс надад нууцаа хэлдэг. Би өөрийнхөө нууцыг чамд хэлье: би айж байна.', "People tell me their secrets. Here's mine: I'm scared."],
        [['Би ч бас. Хамт айя.', 'Me too. Let us be scared together.'], ['Ингэхэд арай дээр юм байна.', 'That really is better.'], 10],
        [['Чи байгаа болохоор бид айдаггүй.', "We're brave because you're here."], ['Намайг уйлуулах нь.', "You'll make me cry."], 10]]] },
  des: { name: ['Сараа', 'Saraa'], job: ['Дизайнер', 'Designer'], cls: ['Харваач', 'Ranger'],
    skin: '#f7d6bd', hair: '#2b2030', cloth: '#3f7d5a', style: 'bun', body: 'f', gear: 'hood',
    love: ['Энэ мөчид засах юм алга. Яг ингээд орхиё.', "There is nothing to fix in this moment. Leave it exactly like this."],
    talks: [
      [['Энэ галын өнгийг хараач. Яг ямар улбар шар вэ?', 'Look at the colour of this fire. What orange is that?'],
        [['Ирмэг нь арай ягаан юм шиг.', 'A little pink at the edges.'], ['Чи хардаг хүн юм байна!', 'You can actually see!'], 8],
        [['Халуун улбар шар.', 'Hot orange.'], ['...Нэр нь муугүй шүү.', "...Not a bad name, actually."], 6],
        [['Зүгээр л гал шүү дээ.', "It's just fire."], ['Би үүнийг сонссонгүй.', "I didn't hear that."], 0]],
      [['Би сумаа дахин будсан. Долоо дахь удаагаа.', "I repainted my arrows. For the seventh time."],
        [['Дахиад нэг хувилбар үзүүлээч.', 'Show me another version.'], ['Хэн ч «дахиад» гэж баяртай хэлдэггүй!', 'Nobody ever says "another" and smiles!'], 9],
        [['Гурав дахь нь дээр байсан.', 'The third one was better.'], ['Би ч тэгж бодсон юм. Чимээгүй бай.', 'I thought so too. Hush.'], 7]],
      [['Дууссан гэж хэлэх надад хамгийн хэцүү. Дутуу юм шиг санагддаг.', "Saying something is finished is the hardest part. It always feels lacking."],
        [['Чи өөрөө дутуу биш шүү.', 'You are not lacking.'], ['...Үүнийг хадгаллаа. Эцсийн хувилбар.', '...Saved. Final version.'], 10],
        [['Луу бидэнд хугацаа тавьчихсан болохоор дуусна.', 'The dragon set a deadline. We will finish.'], ['Ха! Тэр ч үнэн.', 'Ha! True enough.'], 9]]] },
  sales: { name: ['Ганаа', 'Ganaa'], job: ['Борлуулалт', 'Sales'], cls: ['Берсерк', 'Berserker'],
    skin: '#b9764f', hair: '#2b1512', cloth: '#b5432f', style: 'short', body: 'm', gear: 'horns',
    love: ['Тийм! ...Энэ удаа би үнэхээр бодож хэлсэн.', "Yes! ...And this time I thought about it before saying it."],
    talks: [
      [['Би өнөөдөр нэг шавранд даатгал зарах шахлаа.', 'I nearly sold insurance to a slime today.'],
        [['Юу гэж хэлсэн юм бэ? Заагаад өгөөч.', 'What did you say to it? Teach me.'], ['Эхлээд сонс. Тэгээд л ярь. Нууц нь энэ.', 'Listen first, then talk. That is the whole secret.'], 8],
        [['Шавар мөнгөтэй юу?', 'Do slimes have money?'], ['Зургаан алт. Би шалгасан.', 'Six gold. I checked.'], 5]],
      [['Би бүхэнд «болно» гэж хэлдэг. «Үгүй» гэж хэлэхээс айдаг.', 'I say yes to everything. I am afraid of saying no.'],
        [['Надад «үгүй» гэж хэлээд үз.', 'Try saying no to me.'], ['Үгүй! ...Өө, гоё юм байна.', 'No! ...Oh, that feels great.'], 9],
        [['Тэгвэл надад сүхээ өг.', 'Then give me your axe.'], ['Бо... ҮГҮЙ!', 'Ye... NO!'], 8]],
      [['Энэ бүхэн дуусвал би чамд жинхэнэ хоол авч өгнө. Энэ бол амлалт, борлуулалт биш.', 'When this is over I am buying you a real dinner. A promise, not a pitch.'],
        [['Чиний амлалтад итгэж байна.', 'I trust your word.'], ['Чи л анхны хүн нь.', "You're the first."], 10],
        [['Амттантай юу?', 'With dessert?'], ['Хоёр амттантай.', 'With two desserts.'], 9]]] },
  acc: { name: ['Номи', 'Nomi'], job: ['Нягтлан бодогч', 'Accountant'], cls: ['Хулгайч', 'Rogue'],
    skin: '#f3c6a5', hair: '#2b1512', cloth: '#6a3f86', style: 'bob', body: 'f', gear: 'none', glasses: true,
    love: ['Би хоёр удаа тооцоолсон. Хариу нь хоёуланд нь тийм гарсан.', "I checked the sum twice. Both times it came out yes."],
    talks: [
      [['Бид өнөөдөр гурван эм хэрэглэсэн. Нэгийнх нь баримт алга.', 'We used three potions today. One has no receipt.'],
        [['Энд байна. Хадгалсан юм.', 'Here. I kept it.'], ['Чи... баримт хадгалдаг хүн үү?', 'You... keep receipts?'], 8],
        [['Мангас иднэ гэж идсэн.', 'A monster ate it.'], ['Би «мангас» гэсэн ангилал нээлээ.', 'I have opened a category called "monster".'], 6],
        [['Хамаагүй биз дээ?', 'Does it matter?'], ['Маргааш ярья.', 'We will talk tomorrow.'], 0]],
      [['Намайг хулгайч болгосон нь доромжлол. Би алтан зоос ч дутааж үзээгүй.', "Making me a rogue is an insult. I've never been one coin short."],
        [['Тийм болохоор л чамд түрийвчээ өгсөн.', "That's why you hold the purse."], ['Зөв шийдвэр. Хоёр хувиар хадгалъя.', 'Correct decision. Let us file it in two copies.'], 9],
        [['Гэхдээ чи чимээгүй алхдаг шүү дээ.', 'You do walk very quietly, though.'], ['Өрийг тэгж л нэхдэг юм.', 'That is how one collects debts.'], 7]],
      [['Би бүхнийг тоолдог. Танилцсанаас хойш хэдэн удаа инээснээ ч тоолсон.', "I count everything. Even how often I've laughed since we met."],
        [['Хэд болсон бэ?', "What's the total?"], ['Дөчин хоёр. Одоо дөчин гурав.', 'Forty-two. Forty-three now.'], 10],
        [['Тайлан хэрэгтэй юу?', 'Do you need a report on that?'], ['Аль хэдийн бичсэн.', 'Already written.'], 9]]] },
  it: { name: ['Батаа', 'Bataa'], job: ['Мэдээллийн технологи', 'IT'], cls: ['Аянгын илбэчин', 'Storm mage'],
    skin: '#f0c19c', hair: '#241a1c', cloth: '#35407f', style: 'short', body: 'm', gear: 'hat', glasses: true,
    love: ['Систем... хариу өгөхгүй байна. Түр хүлээ. Тийм. Тийм!', "System... not responding. One moment. Yes. Yes!"],
    talks: [
      [['Аянга ажиллахгүй болохоор нь саваагаа унтраагаад асаасан. Болсон.', 'My lightning stopped, so I turned the staff off and on. It worked.'],
        [['Үргэлж болдог юм байна шүү дээ.', 'It really does always work.'], ['ЭЦЭСТ НЬ. Эцэст нь хэн нэгэн ойлголоо.', 'FINALLY. Finally someone gets it.'], 8],
        [['Саваа унтардаг юм уу?', 'Staffs have an off switch?'], ['Гарын авлагыг хэн ч уншдаггүй...', 'Nobody reads the manual...'], 4]],
      [['Хүмүүс надтай зөвхөн юм эвдэрсэн үед ярьдаг.', 'People only talk to me when something is broken.'],
        [['Одоо юу ч эвдрээгүй. Ярьцгаая.', "Nothing's broken now. Let's talk."], ['...Чи одны тухай сонирхдог уу?', '...Are you into stars, by any chance?'], 9],
        [['Миний утас...', 'About my phone...'], ['Мэдэж байсан юм.', 'I knew it.'], 2]],
      [['Би бүх зүйлийг таван газар нөөцөлдөг. Харин хүнийг нөөцөлж болдоггүй.', "I back everything up in five places. You can't back up people."],
        [['Тийм болохоор бие биенээ хамгаална.', 'So we look after each other.'], ['Тийм. Энэ бол хамгийн сайн нөөц.', 'Yes. That is the best backup.'], 10],
        [['Би хаашаа ч явахгүй.', "I'm not going anywhere."], ['Бүртгэлд тэмдэглэлээ.', 'Logged.'], 10]]] },
};
