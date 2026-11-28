const TAROT_CARDS = [
  // Major Arcana
  {
    name: "0 The Fool", file: "the fool.png",
    thai: "ผู้เริ่มต้น", theme: "การเปิดรับจุดเริ่มต้นใหม่",
    guidance: "สถานการณ์นี้ชวนให้ลองสิ่งใหม่ด้วยใจเปิดกว้าง ค่อย ๆ ลงมือและเปิดพื้นที่ให้เรียนรู้จากสิ่งที่พบระหว่างทาง",
    en: {
      theme: "taking a first step with an open mind",
      guidance: "Give yourself room to try something new. Start with a manageable step and notice what you learn along the way."
    }
  },
  {
    name: "I The Magician", file: "THE MAGICIAN.png",
    thai: "นักมายากล", theme: "การใช้สิ่งที่มีให้เกิดผล",
    guidance: "ทบทวนทักษะและทรัพยากรที่มีอยู่ แล้วเลือกนำมาใช้ให้เหมาะกับเป้าหมาย การลงมืออย่างตั้งใจจะช่วยให้ความคิดเป็นรูปธรรม",
    en: {
      theme: "making good use of what you have",
      guidance: "Take stock of your skills and resources and decide how they can serve your goal. A deliberate first action can turn an idea into something concrete."
    }
  },
  {
    name: "II The High Priestess", file: "The High Priestess.png",
    thai: "มหาปุโรหิตหญิง", theme: "การรับฟังความรู้สึกของตนเอง",
    guidance: "ให้เวลาตนเองสังเกตความรู้สึกและรายละเอียดที่อาจถูกมองข้าม ความเงียบและการทบทวนช่วยให้เห็นเรื่องสำคัญชัดขึ้น",
    en: {
      theme: "listening to your intuition",
      guidance: "Take time to notice your feelings and the details you might have overlooked. A quiet moment to reflect can help you see what matters."
    }
  },
  {
    name: "III The Empress", file: "The Empress.png",
    thai: "จักรพรรดินี", theme: "การดูแลให้สิ่งสำคัญเติบโต",
    guidance: "ให้ความสำคัญกับการดูแลตนเองและสิ่งที่มีคุณค่า การเอาใจใส่อย่างสม่ำเสมอช่วยให้สิ่งที่กำลังพัฒนาเติบโตได้ตามจังหวะ",
    en: {
      theme: "nurturing what matters",
      guidance: "Care for yourself and the things you value. Steady attention gives what you are working on room to grow at its own pace."
    }
  },
  {
    name: "IV The Emperor", file: "The Emperor.png",
    thai: "จักรพรรดิ", theme: "การสร้างหลักและวางแผนระยะยาว",
    guidance: "การกำหนดขอบเขต หน้าที่ และลำดับความสำคัญให้ชัดเจนช่วยให้รับมือกับสถานการณ์ได้อย่างมั่นคง",
    en: {
      theme: "creating structure and planning ahead",
      guidance: "Set clear boundaries, responsibilities, and priorities. A sound structure can help you handle the situation with more confidence."
    }
  },
  {
    name: "V The Hierophant", file: "The Hierophant.png",
    thai: "มหาปุโรหิต", theme: "การเรียนรู้จากหลักปฏิบัติและประสบการณ์",
    guidance: "ลองพิจารณาแนวทางที่ผ่านการพิสูจน์หรือรับฟังผู้มีประสบการณ์ และเลือกนำส่วนที่เหมาะกับสถานการณ์ของตนเองมาใช้",
    en: {
      theme: "learning from established practices and experience",
      guidance: "Consider an approach that has worked before or listen to someone with experience. Use the parts that fit your own situation."
    }
  },
  {
    name: "VI The Lovers", file: "The Lovers.png",
    thai: "คู่รัก", theme: "การเลือกตามคุณค่าที่ให้ความสำคัญ",
    guidance: "เมื่อต้องเลือกทิศทาง ลองทบทวนว่าสิ่งใดสอดคล้องกับคุณค่าของตนเองและเคารพผู้ที่เกี่ยวข้อง การสื่อสารตรงไปตรงมาช่วยให้เห็นทางเลือกร่วมกัน",
    en: {
      theme: "making a choice that reflects your values",
      guidance: "When choosing a direction, look for an option that aligns with your values and respects the people involved. A candid conversation can help you find common ground."
    }
  },
  {
    name: "VII The Chariot", file: "The Chariot.png",
    thai: "รถศึก", theme: "การกำหนดทิศทางและเดินหน้า",
    guidance: "กำหนดเป้าหมายที่ชัดแล้วรวบรวมความพยายามไปในทิศทางเดียวกัน ความตั้งใจที่สม่ำเสมอช่วยให้ก้าวผ่านสิ่งรบกวนได้",
    en: {
      theme: "setting a direction and moving forward",
      guidance: "Choose a clear goal and direct your efforts toward it. Staying steady can help you work through distractions."
    }
  },
  {
    name: "VIII Strength", file: "Strength.png",
    thai: "พลังใจ", theme: "ความกล้าหาญที่ควบคู่กับความอ่อนโยน",
    guidance: "เมื่อเผชิญแรงกดดัน ลองตอบสนองอย่างอดทนและอ่อนโยน ความมั่นคงทางใจช่วยให้จัดการกับอารมณ์และสถานการณ์ได้ดีขึ้น",
    en: {
      theme: "courage guided by gentleness",
      guidance: "Under pressure, try responding with patience and kindness. Staying grounded helps you handle both your feelings and the situation itself."
    }
  },
  {
    name: "IX The Hermit", file: "The Hermit.png",
    thai: "ฤๅษี", theme: "การหยุดทบทวนและค้นหาคำตอบ",
    guidance: "เว้นระยะจากเสียงรอบข้างสักครู่เพื่อทบทวนสิ่งที่ตนเองต้องการ การพิจารณาอย่างสงบช่วยให้ตั้งคำถามได้ตรงจุดขึ้น",
    en: {
      theme: "stepping back to reflect",
      guidance: "Take a short break from the noise around you and consider what you need. A quiet look at the situation can help you ask better questions."
    }
  },
  {
    name: "X Wheel of Fortune", file: "Wheel of Fortune.png",
    thai: "วงล้อแห่งโชคชะตา", theme: "การปรับตัวในจังหวะที่เปลี่ยนไป",
    guidance: "ปัจจัยบางอย่างอาจเปลี่ยนไปจากที่คาดไว้ ลองแยกสิ่งที่ควบคุมได้ออกจากสิ่งที่ต้องปรับตาม แล้วเปิดรับทางเลือกที่เกิดขึ้น",
    en: {
      theme: "adapting when circumstances change",
      guidance: "Some things may turn out differently than expected. Separate what you can control from what you need to adapt to, and stay open to the options that emerge."
    }
  },
  {
    name: "XI Justice", file: "Justice.png",
    thai: "ความยุติธรรม", theme: "การชั่งน้ำหนักด้วยเหตุผลและความเป็นธรรม",
    guidance: "รวบรวมข้อเท็จจริงและพิจารณาผลกระทบต่อผู้เกี่ยวข้องให้รอบด้านก่อนตัดสินใจ เพื่อให้ทางเลือกมีเหตุผลและตรวจสอบได้",
    en: {
      theme: "weighing a decision fairly",
      guidance: "Gather the facts and consider the impact on everyone involved before deciding. Aim for a choice you can explain and stand behind."
    }
  },
  {
    name: "XII The Hanged Man", file: "The Hanged Man.png",
    thai: "ชายผู้ห้อยตัว", theme: "การพักและเปลี่ยนมุมมอง",
    guidance: "การชะลอการตัดสินใจอาจเปิดโอกาสให้เห็นทางเลือกที่ไม่เคยนึกถึง ลองพิจารณาว่ามีสิ่งใดที่ยอมปรับได้โดยยังรักษาสิ่งสำคัญไว้",
    en: {
      theme: "pausing to see things from another angle",
      guidance: "Waiting before you decide may reveal a possibility you had missed. Consider what you could adjust while keeping what matters."
    }
  },
  {
    name: "XIII Death", file: "Death.png",
    thai: "การเปลี่ยนผ่าน", theme: "การปิดบทเดิมเพื่อเริ่มต้นอีกครั้ง",
    guidance: "พิจารณาว่าสิ่งใดได้ทำหน้าที่ของมันครบแล้ว การยอมรับการเปลี่ยนผ่านช่วยให้จัดพื้นที่สำหรับสิ่งที่เหมาะกับช่วงถัดไป",
    en: {
      theme: "closing one chapter to make room for another",
      guidance: "Consider what has already served its purpose. Accepting the transition can make room for something that fits the next stage of your life."
    }
  },
  {
    name: "XIV Temperance", file: "Temperance.png",
    thai: "ความพอดี", theme: "การปรับสมดุลและจัดลำดับสิ่งสำคัญ",
    guidance: "ช่วงนี้เหมาะกับการปรับสมดุลและจัดลำดับสิ่งสำคัญ หากมีหลายเรื่องต้องตัดสินใจ ลองพิจารณาทีละเรื่องและเลือกวิธีที่เหมาะกับสถานการณ์ของคุณ",
    en: {
      theme: "finding balance and setting priorities",
      guidance: "This is a chance to restore balance and decide what needs your attention first. If you face several decisions, take them one at a time and choose an approach that suits your circumstances."
    }
  },
  {
    name: "XV The Devil", file: "The Devil.png",
    thai: "พันธนาการ", theme: "การทบทวนความยึดติดและข้อจำกัด",
    guidance: "ลองสังเกตความเคยชินหรือความกังวลที่ทำให้รู้สึกมีทางเลือกจำกัด การเข้าใจต้นเหตุช่วยให้เริ่มปรับสิ่งที่เปลี่ยนแปลงได้",
    en: {
      theme: "reexamining attachments and limitations",
      guidance: "Notice the habits or worries that make your choices feel limited. Understanding where they come from can help you start changing what is within your control."
    }
  },
  {
    name: "XVI The Tower", file: "The Tower.png",
    thai: "หอคอย", theme: "การปรับตัวเมื่อสิ่งที่เคยมั่นคงเปลี่ยนไป",
    guidance: "หากเงื่อนไขเดิมใช้ไม่ได้แล้ว ให้เวลาตนเองตั้งหลักและพิจารณาว่าส่วนใดควรปรับ การกลับมาดูสิ่งพื้นฐานช่วยให้วางแผนได้ตามความเป็นจริง",
    en: {
      theme: "adapting when a familiar foundation shifts",
      guidance: "If the old conditions no longer apply, give yourself time to regroup and decide what needs to change. Returning to the basics can help you make a realistic plan."
    }
  },
  {
    name: "XVII The Star", file: "The Star.png",
    thai: "ดวงดาวแห่งความหวัง", theme: "การฟื้นพลังและหล่อเลี้ยงความหวัง",
    guidance: "ให้เวลากับการฟื้นตัวและให้คุณค่ากับความคืบหน้าเล็ก ๆ สิ่งที่ตั้งใจไว้สามารถเริ่มพัฒนาได้ด้วยการลงมืออย่างค่อยเป็นค่อยไป",
    en: {
      theme: "recovering your energy and making room for hope",
      guidance: "Give yourself time to recover and recognize small signs of progress. A goal you care about can start to take shape through manageable steps."
    }
  },
  {
    name: "XVIII The Moon", file: "The Moon.png",
    thai: "พระจันทร์", theme: "การรับมือกับข้อมูลที่ยังไม่ชัดเจน",
    guidance: "เมื่อต้องอยู่กับความไม่แน่นอน ลองแยกสิ่งที่ทราบจริงออกจากสิ่งที่กังวล แล้วให้เวลากับการตรวจสอบก่อนตัดสินใจ",
    en: {
      theme: "finding your way through uncertainty",
      guidance: "Separate what you know from what you fear may be true. Give yourself time to check the facts before deciding."
    }
  },
  {
    name: "XIX The Sun", file: "The Sun.png",
    thai: "พระอาทิตย์", theme: "การมองเห็นความสำเร็จและความชัดเจน",
    guidance: "รับรู้ความคืบหน้าและสิ่งที่ทำได้ดี แล้วนำความมั่นใจที่เกิดขึ้นไปต่อยอดกับสิ่งที่ให้ความหมายกับตนเอง",
    en: {
      theme: "recognizing progress and finding clarity",
      guidance: "Take stock of your progress and what you have done well. Use that confidence to build on something personally meaningful."
    }
  },
  {
    name: "XX Judgement", file: "Judgement.png",
    thai: "การตื่นรู้", theme: "การทบทวนประสบการณ์และเลือกทิศทาง",
    guidance: "ลองพิจารณาว่าสิ่งที่ได้เรียนรู้เปลี่ยนมุมมองของตนเองอย่างไร แล้วนำบทเรียนนั้นมาใช้ตัดสินใจในช่วงถัดไป",
    en: {
      theme: "reflecting on experience and choosing a direction",
      guidance: "Consider how what you have learned has changed your perspective. Carry that insight into decisions about what comes next."
    }
  },
  {
    name: "XXI The World", file: "The WORLD.png",
    thai: "โลก", theme: "การทำสิ่งหนึ่งให้สมบูรณ์และเปิดบทใหม่",
    guidance: "ทบทวนสิ่งที่เดินมาถึงจุดหมายและเก็บบทเรียนที่มีค่าไว้ การปิดช่วงหนึ่งอย่างตั้งใจช่วยให้เริ่มช่วงถัดไปด้วยความชัดเจน",
    en: {
      theme: "completing one chapter and opening another",
      guidance: "Reflect on what you have brought to completion and keep the lessons that matter. Closing this stage deliberately can bring clarity to the next one."
    }
  },
  // Wands
  {
    name: "Ace of Wands", file: "Ace of Wands.png",
    thai: "หนึ่งไม้เท้า", theme: "แรงบันดาลใจและการเริ่มลงมือ",
    guidance: "หากมีสิ่งที่สนใจ ลองเริ่มจากขั้นเล็ก ๆ ที่ทำได้จริง เพื่อดูว่าแนวคิดนั้นพัฒนาไปในทิศทางใด",
    en: {
      theme: "following inspiration with a first step",
      guidance: "If something has caught your interest, try one small step you can realistically take. See where the idea goes from there."
    }
  },
  {
    name: "Two of Wands", file: "Two of Wands.png",
    thai: "สองไม้เท้า", theme: "การวางแผนและเลือกทิศทาง",
    guidance: "มองเป้าหมายให้ไกลกว่าขั้นตอนตรงหน้า แล้วเปรียบเทียบทางเลือกกับทรัพยากรที่มี ก่อนกำหนดทางที่จะเดินต่อ",
    en: {
      theme: "planning ahead and choosing a direction",
      guidance: "Look beyond the immediate step and compare your options with the resources available. Then decide what direction to take."
    }
  },
  {
    name: "Three of Wands", file: "Three of Wands.png",
    thai: "สามไม้เท้า", theme: "การขยายมุมมองและติดตามผล",
    guidance: "สิ่งที่เริ่มไว้ควรได้รับการติดตามอย่างต่อเนื่อง ระหว่างรอผล ลองพิจารณาโอกาสจากแนวทางหรือบริบทที่อยู่นอกความคุ้นเคย",
    en: {
      theme: "widening your view while you follow up",
      guidance: "Check in on what you have already started. While you wait for results, consider which opportunities might come from a less familiar approach or setting."
    }
  },
  {
    name: "Four of Wands", file: "Four of Wands.png",
    thai: "สี่ไม้เท้า", theme: "ความมั่นคงระยะต้นและการฉลองความคืบหน้า",
    guidance: "ให้เวลารับรู้หมุดหมายที่ทำได้และแบ่งปันความยินดีกับคนที่เกี่ยวข้อง พื้นฐานที่เริ่มลงตัวสามารถนำไปต่อยอดได้",
    en: {
      theme: "celebrating progress and building on it",
      guidance: "Recognize what you have achieved and share the moment with the people who helped. You can build on the foundation you have begun to establish."
    }
  },
  {
    name: "Five of Wands", file: "Five of Wands.png",
    thai: "ห้าไม้เท้า", theme: "การจัดการความเห็นต่าง",
    guidance: "เมื่อมีหลายแนวคิดแข่งขันกัน ลองทำความเข้าใจเหตุผลของแต่ละฝ่าย ความแตกต่างอาจช่วยให้เห็นทางเลือกที่รอบด้านขึ้น",
    en: {
      theme: "working through disagreements",
      guidance: "When several ideas compete, try to understand the reasoning behind each one. Disagreement may help you consider options you would otherwise miss."
    }
  },
  {
    name: "Six of Wands", file: "Six of Wands.png",
    thai: "หกไม้เท้า", theme: "การได้รับการยอมรับจากความพยายาม",
    guidance: "ยอมรับคุณค่าของสิ่งที่ได้ทำและเปิดรับคำตอบรับจากผู้อื่น มองความสำเร็จที่ผ่านมาเป็นข้อมูลสำหรับก้าวถัดไป",
    en: {
      theme: "recognizing the results of your efforts",
      guidance: "Give yourself credit for the work you have put in and listen to feedback. What went well can guide your next step."
    }
  },
  {
    name: "Seven of Wands", file: "Seven of Wands.png",
    thai: "เจ็ดไม้เท้า", theme: "การรักษาจุดยืนที่มีเหตุผล",
    guidance: "พิจารณาว่าสิ่งใดควรรักษาไว้และเรื่องใดยืดหยุ่นได้ เมื่อต้องยืนยันจุดยืน ให้อธิบายด้วยเหตุผลและเคารพความเห็นต่าง",
    en: {
      theme: "standing behind a position for good reasons",
      guidance: "Decide what is worth standing up for and where you can be flexible. Explain your reasoning and give other viewpoints a fair hearing."
    }
  },
  {
    name: "Eight of Wands", file: "Eight of Wands.png",
    thai: "แปดไม้เท้า", theme: "การปรับตัวเมื่อความคืบหน้าเกิดขึ้นรวดเร็ว",
    guidance: "สถานการณ์ที่เปลี่ยนเร็วเหมาะกับการสื่อสารให้ชัดและจัดลำดับเรื่องเร่งด่วน เพื่อให้ตอบสนองได้ทันโดยยังรักษาความรอบคอบ",
    en: {
      theme: "keeping up when events move quickly",
      guidance: "When things are moving fast, communicate clearly and identify what needs attention first. That makes it easier to respond on time and with care."
    }
  },
  {
    name: "Nine of Wands", file: "Nine of Wands.png",
    thai: "เก้าไม้เท้า", theme: "การประคองความพยายามและรักษาขอบเขต",
    guidance: "ใช้บทเรียนที่ผ่านมาเตรียมรับมือสิ่งที่อาจเกิดซ้ำ พร้อมเว้นพื้นที่ให้พักเพื่อรักษากำลังสำหรับสิ่งที่ยังต้องทำ",
    en: {
      theme: "pacing your effort and respecting your limits",
      guidance: "Use what you have learned to prepare for challenges that might return. Make room for rest so you have the energy for what still needs doing."
    }
  },
  {
    name: "Ten of Wands", file: "Ten of Wands.png",
    thai: "สิบไม้เท้า", theme: "การจัดการภาระที่มากเกินกำลัง",
    guidance: "ทบทวนว่าหน้าที่ใดจำเป็นต้องรับผิดชอบเอง และส่วนใดแบ่งให้ผู้อื่นช่วยได้ การลดภาระที่ไม่จำเป็นช่วยให้ดูแลเรื่องสำคัญได้ดีขึ้น",
    en: {
      theme: "making an overwhelming workload manageable",
      guidance: "Consider which tasks you need to take responsibility for and where you can ask for help. Letting go of unnecessary work frees up time for what matters most."
    }
  },
  {
    name: "Page of Wands", file: "Page Of Wands.png",
    thai: "เด็กถือไม้เท้า", theme: "การสำรวจความสนใจใหม่",
    guidance: "เปิดพื้นที่ให้ความอยากรู้อยากลอง แล้วใช้การทดลองเล็ก ๆ เพื่อพิจารณาว่าสิ่งใดเหมาะจะพัฒนาต่อ",
    en: {
      theme: "exploring a new interest",
      guidance: "Give your curiosity a little room. Try a small experiment to see whether the interest is worth pursuing."
    }
  },
  {
    name: "Knight of Wands", file: "Knight of Wands.png",
    thai: "อัศวินถือไม้เท้า", theme: "การลงมืออย่างกระตือรือร้น",
    guidance: "ใช้ความกระตือรือร้นสร้างความคืบหน้า พร้อมตรวจสอบเป้าหมายและผลกระทบก่อนเร่งลงมือในเรื่องสำคัญ",
    en: {
      theme: "putting enthusiasm to work",
      guidance: "Use your enthusiasm to move things forward. Before rushing an important decision, check your goal and consider the impact."
    }
  },
  {
    name: "Queen of Wands", file: "Queen of Wands.png",
    thai: "ราชินีถือไม้เท้า", theme: "ความมั่นใจและการแสดงออกอย่างสร้างสรรค์",
    guidance: "ใช้ความถนัดและความเชื่อมั่นเพื่อสื่อสารแนวคิดให้ชัด พร้อมเปิดพื้นที่ให้ผู้อื่นมีส่วนร่วมและแสดงศักยภาพ",
    en: {
      theme: "expressing yourself with confidence and creativity",
      guidance: "Use your strengths and confidence to communicate your ideas clearly. Make room for others to contribute and show what they can do."
    }
  },
  {
    name: "King of Wands", file: "King of Wands.png",
    thai: "ราชาถือไม้เท้า", theme: "การนำทางด้วยวิสัยทัศน์และความตั้งใจ",
    guidance: "เมื่อมีหน้าที่กำหนดทิศทาง ลองสื่อสารเป้าหมายให้เข้าใจตรงกันและเลือกลงมือในเรื่องที่ส่งผลต่อภาพรวม",
    en: {
      theme: "leading with purpose and vision",
      guidance: "When you are responsible for setting a direction, explain the goal clearly and focus on actions that will make a meaningful difference."
    }
  },
  // Cups
  {
    name: "Ace of Cups", file: "Ace of Cups.png",
    thai: "หนึ่งถ้วย", theme: "การเปิดใจรับความรู้สึกใหม่",
    guidance: "ให้พื้นที่กับความรู้สึกที่เกิดขึ้นและสังเกตว่าสิ่งใดช่วยให้รู้สึกมีพลัง ความเปิดกว้างช่วยให้เห็นโอกาสในการเชื่อมโยงกับผู้อื่น",
    en: {
      theme: "opening up to new feelings",
      guidance: "Give yourself room to feel what comes up and notice what gives you energy. Being receptive can help you see chances to connect with others."
    }
  },
  {
    name: "Two of Cups", file: "2 of cups.png",
    thai: "สองถ้วย", theme: "การพบกันครึ่งทางและความเข้าใจร่วมกัน",
    guidance: "การรับฟังความต้องการของทั้งสองฝ่ายช่วยสร้างความเข้าใจ ลองมองหาทางเลือกที่ให้ความสำคัญกับความรู้สึกและขอบเขตของทุกฝ่าย",
    en: {
      theme: "meeting halfway and building understanding",
      guidance: "Listen to what each person needs. Look for an option that respects everyone's feelings and boundaries."
    }
  },
  {
    name: "Three of Cups", file: "3 of cups.png",
    thai: "สามถ้วย", theme: "การแบ่งปันความยินดีและแรงสนับสนุน",
    guidance: "ให้เวลากับผู้คนหรือกลุ่มที่ทำให้รู้สึกได้รับการสนับสนุน การแบ่งปันช่วงเวลาดี ๆ ช่วยเสริมกำลังใจให้กัน",
    en: {
      theme: "sharing joy and finding support",
      guidance: "Make time for people or groups that help you feel supported. Sharing good moments can encourage everyone involved."
    }
  },
  {
    name: "Four of Cups", file: "4 of cups.png",
    thai: "สี่ถ้วย", theme: "การทบทวนความสนใจและโอกาสที่มองข้าม",
    guidance: "หากรู้สึกเฉยชากับสิ่งรอบตัว ลองให้เวลาตนเองทบทวนความต้องการและพิจารณาว่ามีโอกาสใดที่ยังไม่เคยเปิดใจให้",
    en: {
      theme: "reconsidering what interests you and what you may have overlooked",
      guidance: "If you feel indifferent about what is around you, take time to consider what you need and whether there is an opportunity you have yet to give a chance."
    }
  },
  {
    name: "Five of Cups", file: "5 of cups.png",
    thai: "ห้าถ้วย", theme: "การยอมรับความผิดหวังและเห็นสิ่งที่ยังมี",
    guidance: "ให้พื้นที่กับความรู้สึกต่อสิ่งที่สูญเสีย แล้วค่อย ๆ สำรวจว่ามีสิ่งใดหรือใครที่ยังช่วยให้ก้าวต่อไปได้",
    en: {
      theme: "acknowledging disappointment and noticing what remains",
      guidance: "Let yourself recognize what did not go as you hoped. When you are ready, look at the connections or resources that are still there to help you move forward."
    }
  },
  {
    name: "Six of Cups", file: "6 of cups.png",
    thai: "หกถ้วย", theme: "การรับมุมมองจากความทรงจำ",
    guidance: "ประสบการณ์และความสัมพันธ์ในอดีตอาจช่วยให้เข้าใจความรู้สึกในปัจจุบัน ลองเก็บส่วนที่ให้กำลังใจและพิจารณาว่าบทเรียนใดใช้ได้ในวันนี้",
    en: {
      theme: "finding perspective in memories",
      guidance: "Past experiences and relationships may help you understand how you feel now. Keep what encourages you and notice which lessons still apply."
    }
  },
  {
    name: "Seven of Cups", file: "7 of cups.png",
    thai: "เจ็ดถ้วย", theme: "การจัดลำดับทางเลือกที่หลากหลาย",
    guidance: "เมื่อมีหลายทางเลือก ลองแยกความเป็นไปได้ออกจากความคาดหวัง แล้วเลือกพิจารณาสิ่งที่ทำได้จริงก่อน",
    en: {
      theme: "sorting through many options",
      guidance: "If you face several possibilities, distinguish what is realistic from what you hope for. Give practical options your attention first."
    }
  },
  {
    name: "Eight of Cups", file: "8 of cups.png",
    thai: "แปดถ้วย", theme: "การทบทวนสิ่งที่ไม่ตอบโจทย์อีกต่อไป",
    guidance: "หากสิ่งที่เคยมีความหมายเริ่มไม่ตอบโจทย์ ลองสำรวจว่าควรปรับความคาดหวังหรือเปลี่ยนทิศทางอย่างค่อยเป็นค่อยไป",
    en: {
      theme: "reconsidering what no longer feels right",
      guidance: "If something that once mattered no longer meets your needs, explore whether to adjust your expectations or gradually change course."
    }
  },
  {
    name: "Nine of Cups", file: "9 of cups.png",
    thai: "เก้าถ้วย", theme: "การเห็นคุณค่าของสิ่งที่ทำได้",
    guidance: "ให้เวลารับรู้ความพึงพอใจและสิ่งที่ทำสำเร็จ แล้วทบทวนว่ามีสิ่งใดที่อยากรักษาหรือพัฒนาต่ออย่างสม่ำเสมอ",
    en: {
      theme: "appreciating what you have achieved",
      guidance: "Take a moment to enjoy what you have accomplished. Consider what you want to preserve and what you would like to keep developing."
    }
  },
  {
    name: "Ten of Cups", file: "10 of cups.png",
    thai: "สิบถ้วย", theme: "ความกลมกลืนและการดูแลความสัมพันธ์",
    guidance: "ความรู้สึกเป็นส่วนหนึ่งเกิดขึ้นได้จากการให้เวลาและรับฟังกัน ลองดูแลความสัมพันธ์ที่ทำให้รู้สึกปลอดภัยและเป็นตัวของตัวเอง",
    en: {
      theme: "fostering harmony and caring for relationships",
      guidance: "A sense of belonging can grow when people make time for each other and listen. Nurture relationships where you feel safe and able to be yourself."
    }
  },
  {
    name: "Page of Cups", file: "Page Of Cups.png",
    thai: "เด็กถือถ้วย", theme: "การรับฟังความรู้สึกอย่างเปิดใจ",
    guidance: "ความรู้สึกที่ละเอียดอ่อนอาจช่วยให้พบแนวคิดใหม่ ลองสื่อสารความรู้สึกอย่างจริงใจและให้พื้นที่กับจินตนาการ",
    en: {
      theme: "listening to your feelings with curiosity",
      guidance: "Subtle feelings may lead to a new idea. Try expressing what you feel honestly and giving your imagination some room."
    }
  },
  {
    name: "Knight of Cups", file: "Knight of Cups.png",
    thai: "อัศวินถือถ้วย", theme: "การเดินตามแรงบันดาลใจอย่างรอบคอบ",
    guidance: "ให้คุณค่ากับสิ่งที่รู้สึกสนใจ พร้อมพิจารณาว่าความคาดหวังและเงื่อนไขจริงสอดคล้องกันก่อนตอบรับหรือทุ่มเท",
    en: {
      theme: "following inspiration with care",
      guidance: "Take your interests seriously. Before committing your time or energy, consider whether your expectations fit the circumstances."
    }
  },
  {
    name: "Queen of Cups", file: "Queen of Cups.png",
    thai: "ราชินีถือถ้วย", theme: "ความเข้าใจทางอารมณ์และความเห็นอกเห็นใจ",
    guidance: "ใช้ความเข้าใจรับฟังทั้งตนเองและผู้อื่น พร้อมสังเกตขอบเขตที่ช่วยให้ดูแลความรู้สึกของทุกฝ่ายได้พอดี",
    en: {
      theme: "emotional understanding and compassion",
      guidance: "Listen to yourself and to others with empathy. Notice which boundaries help you care for everyone's feelings, including your own."
    }
  },
  {
    name: "King of Cups", file: "King of Cups.png",
    thai: "ราชาถือถ้วย", theme: "ความมั่นคงทางอารมณ์และความรอบคอบ",
    guidance: "รับรู้ความรู้สึกที่เกิดขึ้นและเลือกตอบสนองอย่างมีสติ ความเห็นอกเห็นใจที่ควบคู่กับความชัดเจนช่วยให้ตัดสินใจรอบคอบขึ้น",
    en: {
      theme: "emotional steadiness and thoughtful judgment",
      guidance: "Notice how you feel and choose how to respond. Combining empathy with clear thinking can help you make a more considered decision."
    }
  },
  // Swords
  {
    name: "Ace of Swords", file: "Ace of Swords.png",
    thai: "หนึ่งดาบ", theme: "ความชัดเจนทางความคิดและการสื่อสาร",
    guidance: "ลองระบุประเด็นสำคัญให้ชัด แยกข้อเท็จจริงจากข้อสันนิษฐาน แล้วสื่อสารสิ่งที่คิดด้วยภาษาที่เข้าใจง่าย",
    en: {
      theme: "thinking clearly and communicating plainly",
      guidance: "Identify the central issue and separate the facts from assumptions. Then explain what you are thinking in straightforward language."
    }
  },
  {
    name: "Two of Swords", file: "2 of Swords.png",
    thai: "สองดาบ", theme: "การทบทวนทางเลือกเมื่อยังลังเล",
    guidance: "เมื่อตัดสินใจได้ยาก ลองตรวจสอบว่าขาดข้อมูลส่วนใดหรือมีความรู้สึกใดที่ยังไม่ได้พิจารณา แล้วให้เวลาตนเองก่อนเลือก",
    en: {
      theme: "reexamining your options when you feel undecided",
      guidance: "If a decision feels difficult, consider what information is missing or which feelings need attention. Give yourself time to decide."
    }
  },
  {
    name: "Three of Swords", file: "3 of Swords.png",
    thai: "สามดาบ", theme: "การเผชิญความผิดหวังด้วยความเข้าใจ",
    guidance: "หากมีเรื่องที่กระทบใจ ให้เวลารับรู้ความรู้สึกตามจริง การสื่อสารอย่างระมัดระวังและการยอมรับสิ่งที่เกิดขึ้นช่วยให้ค่อย ๆ ตั้งหลักได้",
    en: {
      theme: "facing disappointment with understanding",
      guidance: "If something has hurt you, give yourself time to recognize how you feel. A careful conversation and accepting what happened can help you recover gradually."
    }
  },
  {
    name: "Four of Swords", file: "4 of Swords.png",
    thai: "สี่ดาบ", theme: "การพักและฟื้นพลังความคิด",
    guidance: "เว้นระยะจากสิ่งที่กดดันเพื่อให้มีเวลาพักและทบทวน เมื่อพร้อมค่อยกลับมาพิจารณาสถานการณ์ด้วยความคิดที่แจ่มชัดขึ้น",
    en: {
      theme: "resting and regaining mental energy",
      guidance: "Step back from the pressure to rest and reflect. Return when you are ready to look at the situation with a clearer mind."
    }
  },
  {
    name: "Five of Swords", file: "5 of Swords.png",
    thai: "ห้าดาบ", theme: "การพิจารณาต้นทุนของความขัดแย้ง",
    guidance: "เมื่อมีความขัดแย้ง ลองมองผลที่ตามมานอกเหนือจากการชนะ การเลือกประเด็นที่ควรพูดและวิธีสื่อสารช่วยลดความเสียหายที่ไม่จำเป็น",
    en: {
      theme: "considering the cost of conflict",
      guidance: "In a conflict, consider what happens after one side wins. Choosing what to raise and how to say it can reduce avoidable harm."
    }
  },
  {
    name: "Six of Swords", file: "6 of Swords.png",
    thai: "หกดาบ", theme: "การค่อย ๆ พ้นจากความตึงเครียด",
    guidance: "มองหาวิธีเปลี่ยนสภาพแวดล้อมหรือมุมมองทีละขั้น เพื่อให้ตนเองห่างจากสิ่งที่สร้างความตึงเครียดและมีพื้นที่พักใจ",
    en: {
      theme: "gradually moving away from strain",
      guidance: "Look for a change of setting or perspective you can make one step at a time. Distance from a stressful situation can give you room to recover."
    }
  },
  {
    name: "Seven of Swords", file: "7 of Swords.png",
    thai: "เจ็ดดาบ", theme: "การตรวจสอบข้อมูลและวางแผนอย่างรอบคอบ",
    guidance: "เมื่อข้อมูลไม่ครบถ้วน ลองตรวจสอบรายละเอียดและเลือกวิธีสื่อสารที่ซื่อตรงต่อทั้งตนเองและผู้เกี่ยวข้อง",
    en: {
      theme: "checking the facts and planning carefully",
      guidance: "If information is incomplete, verify the details and choose a way to communicate honestly with yourself and the people involved."
    }
  },
  {
    name: "Eight of Swords", file: "8 of Swords.png",
    thai: "แปดดาบ", theme: "การมองเห็นทางเลือกภายใต้ข้อจำกัด",
    guidance: "ลองแยกข้อจำกัดที่เกิดขึ้นจริงจากข้อกังวลในใจ การเปลี่ยนมุมมองหรือขอความเห็นจากคนที่ไว้ใจอาจช่วยให้เห็นทางเลือกมากขึ้น",
    en: {
      theme: "finding options within your limits",
      guidance: "Separate real constraints from worries. A different perspective or a conversation with someone you trust may reveal an option you have not seen."
    }
  },
  {
    name: "Nine of Swords", file: "9 of Swords.png",
    thai: "เก้าดาบ", theme: "การจัดการความกังวลที่วนซ้ำ",
    guidance: "เมื่อความกังวลเกิดขึ้นซ้ำ ๆ ลองระบุเรื่องที่จัดการได้ก่อนและให้เวลาตนเองพักจากสิ่งที่ยังหาคำตอบไม่ได้",
    en: {
      theme: "handling recurring worries",
      guidance: "If a worry keeps coming back, name one part you can address. Give yourself a break from the questions you cannot answer yet."
    }
  },
  {
    name: "Ten of Swords", file: "10 of Swords.png",
    thai: "สิบดาบ", theme: "การฟื้นตัวหลังสิ่งหนึ่งสิ้นสุดลง",
    guidance: "ยอมรับความรู้สึกที่มากับการสิ้นสุดและให้เวลาตั้งหลัก บทเรียนจากสิ่งที่ผ่านมาอาจช่วยในการเริ่มต้นอีกครั้ง",
    en: {
      theme: "recovering after an ending",
      guidance: "Acknowledge how the ending feels and give yourself time to regain your footing. What you learned can help you begin again."
    }
  },
  {
    name: "Page of Swords", file: "Page Of Swords.png",
    thai: "เด็กถือดาบ", theme: "การตั้งคำถามและตรวจสอบข้อมูล",
    guidance: "ใช้ความอยากรู้เพื่อค้นหาข้อมูลจากหลายมุม แล้วพิจารณาความน่าเชื่อถือก่อนสรุปหรือนำไปใช้",
    en: {
      theme: "asking questions and checking sources",
      guidance: "Follow your curiosity by seeking more than one perspective. Consider how reliable your sources are before reaching a conclusion or acting on it."
    }
  },
  {
    name: "Knight of Swords", file: "Knight of Swords.png",
    thai: "อัศวินถือดาบ", theme: "การลงมืออย่างรวดเร็วโดยคำนึงถึงผลกระทบ",
    guidance: "ความชัดเจนช่วยให้เดินหน้าได้เร็ว ลองเว้นจังหวะทบทวนผลของคำพูดและการตัดสินใจก่อนลงมือ",
    en: {
      theme: "acting quickly with the consequences in mind",
      guidance: "A clear goal can help you move quickly. Take a moment to consider the effect of your words and choices before acting."
    }
  },
  {
    name: "Queen of Swords", file: "Queen of Swords.png",
    thai: "ราชินีถือดาบ", theme: "การใช้เหตุผลและรักษาขอบเขต",
    guidance: "พิจารณาเรื่องต่าง ๆ ตามข้อเท็จจริงและสื่อสารขอบเขตที่จำเป็นอย่างตรงไปตรงมา พร้อมรับฟังความรู้สึกของผู้เกี่ยวข้อง",
    en: {
      theme: "using reason and setting clear boundaries",
      guidance: "Look at the facts and state your boundaries plainly. Leave room to hear how the people involved feel."
    }
  },
  {
    name: "King of Swords", file: "King of Swords.png",
    thai: "ราชาถือดาบ", theme: "การวิเคราะห์และตัดสินใจอย่างเป็นระบบ",
    guidance: "เมื่อต้องพิจารณาเรื่องซับซ้อน ลองใช้หลักเกณฑ์ที่ชัดเจนและแยกข้อเท็จจริงจากความเห็น เพื่อให้ตัดสินใจได้อย่างเป็นธรรม",
    en: {
      theme: "analyzing a situation and making a reasoned decision",
      guidance: "When dealing with a complicated question, use clear criteria and distinguish facts from opinions. This can help you reach a fair decision."
    }
  },
  // Pentacles
  {
    name: "Ace of Pentacles", file: "ACES OF PENTACLES.png",
    thai: "หนึ่งเหรียญ", theme: "โอกาสสร้างรากฐานที่จับต้องได้",
    guidance: "มองหาโอกาสที่นำไปสู่ความมั่นคงได้จริง แล้วลองกำหนดขั้นแรกที่เหมาะกับเวลา ทรัพยากร และความพร้อม",
    en: {
      theme: "building a practical foundation",
      guidance: "Look for a realistic opportunity to create stability. Choose a first step that suits your time, resources, and readiness."
    }
  },
  {
    name: "Two of Pentacles", file: "2 OF PENTACLES.png",
    thai: "สองเหรียญ", theme: "การรักษาสมดุลระหว่างหลายหน้าที่",
    guidance: "ทบทวนภาระและทรัพยากรที่ต้องจัดการพร้อมกัน แล้วปรับวิธีแบ่งเวลาและลำดับความสำคัญให้ทำต่อเนื่องได้",
    en: {
      theme: "balancing several responsibilities",
      guidance: "Take stock of the demands and resources you are juggling. Adjust your priorities and how you spend time so you can keep going at a sustainable pace."
    }
  },
  {
    name: "Three of Pentacles", file: "3 OF PENTACLES.png",
    thai: "สามเหรียญ", theme: "การร่วมมือและพัฒนาคุณภาพ",
    guidance: "ความคืบหน้าเกิดได้จากการแบ่งหน้าที่ ใช้ทักษะที่เสริมกัน และเปิดรับข้อเสนอแนะจากผู้ร่วมงาน",
    en: {
      theme: "working together and improving quality",
      guidance: "Share responsibilities, use complementary skills, and seek feedback from the people you work with. This can help the work progress."
    }
  },
  {
    name: "Four of Pentacles", file: "4 OF PENTACLES.png",
    thai: "สี่เหรียญ", theme: "การรักษาความมั่นคงโดยยังเปิดรับการเปลี่ยนแปลง",
    guidance: "ทบทวนว่าสิ่งใดจำเป็นต้องเก็บรักษาและเรื่องใดลดความเข้มงวดลงได้ การรักษาความมั่นคงอย่างพอดีช่วยเปิดทางให้ปรับตัว",
    en: {
      theme: "protecting stability while allowing room for change",
      guidance: "Decide what you need to protect and where you can loosen your grip. Keeping a sense of security while staying flexible makes it easier to adapt."
    }
  },
  {
    name: "Five of Pentacles", file: "5 OF PENTACLES.png",
    thai: "ห้าเหรียญ", theme: "การมองหาแรงสนับสนุนเมื่อทรัพยากรจำกัด",
    guidance: "หากรู้สึกขาดความช่วยเหลือหรือความมั่นคง ลองสำรวจทรัพยากรที่ยังมีและติดต่อคนหรือช่องทางที่พร้อมสนับสนุน",
    en: {
      theme: "finding support when resources are limited",
      guidance: "If you feel short of help or stability, notice what resources remain available. Reach out to someone or look for a service that may be able to support you."
    }
  },
  {
    name: "Six of Pentacles", file: "6 OF PENTACLES.png",
    thai: "หกเหรียญ", theme: "ความสมดุลระหว่างการให้และการรับ",
    guidance: "พิจารณาว่าการแบ่งปันหรือรับความช่วยเหลือเหมาะกับกำลังและความต้องการของแต่ละฝ่ายเพียงใด",
    en: {
      theme: "balancing giving and receiving",
      guidance: "Consider whether the help you give or receive fits each person's needs and what each person can offer."
    }
  },
  {
    name: "Seven of Pentacles", file: "7 OF PENTACLES.png",
    thai: "เจ็ดเหรียญ", theme: "การประเมินสิ่งที่ลงแรงไว้และให้เวลาผลลัพธ์",
    guidance: "ทบทวนความคืบหน้าจากสิ่งที่ได้ลงแรงและดูว่าส่วนใดควรปรับ ความอดทนช่วยให้พิจารณาผลได้อย่างเป็นธรรมกับตนเอง",
    en: {
      theme: "assessing your effort and giving results time",
      guidance: "Review the progress your work has brought and see where to make adjustments. Giving the results time can help you judge your own effort fairly."
    }
  },
  {
    name: "Eight of Pentacles", file: "8 OF PENTACLES.png",
    thai: "แปดเหรียญ", theme: "การฝึกฝนอย่างสม่ำเสมอ",
    guidance: "แบ่งทักษะที่ต้องการพัฒนาเป็นขั้นเล็ก ๆ แล้วให้เวลากับการฝึกและทบทวนรายละเอียดอย่างต่อเนื่อง",
    en: {
      theme: "building skill through steady practice",
      guidance: "Break the skill you want to develop into small steps. Make regular time to practice and revisit the details."
    }
  },
  {
    name: "Nine of Pentacles", file: "9 OF PENTACLES.png",
    thai: "เก้าเหรียญ", theme: "ความมั่นคงจากความพยายามของตนเอง",
    guidance: "รับรู้สิ่งที่สร้างขึ้นจากความตั้งใจของตนเอง แล้วพิจารณาว่าจะดูแลมาตรฐานและความเป็นอิสระที่ได้มาอย่างไร",
    en: {
      theme: "stability earned through your own efforts",
      guidance: "Recognize what you have built through your own care and effort. Consider how to maintain the standards and independence you have gained."
    }
  },
  {
    name: "Ten of Pentacles", file: "10 OF PENTACLES.png",
    thai: "สิบเหรียญ", theme: "การสร้างความมั่นคงระยะยาวร่วมกัน",
    guidance: "มองว่าการตัดสินใจวันนี้จะส่งผลต่อรากฐานและผู้เกี่ยวข้องในระยะยาวอย่างไร แล้วให้ความสำคัญกับสิ่งที่ส่งต่อคุณค่าได้",
    en: {
      theme: "building lasting stability together",
      guidance: "Think about how today's decisions will affect the foundation you share and the people who depend on it. Prioritize what can keep providing value over time."
    }
  },
  {
    name: "Page of Pentacles", file: "page OF PENTACLES.png",
    thai: "เด็กถือเหรียญ", theme: "การเรียนรู้เพื่อสร้างโอกาสระยะยาว",
    guidance: "สิ่งที่เริ่มจากขนาดเล็กสามารถเป็นพื้นฐานที่ดีได้ ลองเลือกทักษะหรือแนวทางที่ฝึกฝนและติดตามความคืบหน้าได้",
    en: {
      theme: "learning to create a long-term opportunity",
      guidance: "A small beginning can grow into a solid foundation. Choose a skill or approach you can practice and track over time."
    }
  },
  {
    name: "Knight of Pentacles", file: "knights OF PENTACLES.png",
    thai: "อัศวินถือเหรียญ", theme: "การลงมืออย่างสม่ำเสมอและรอบคอบ",
    guidance: "กำหนดขั้นตอนที่ทำได้ต่อเนื่องและตรวจสอบรายละเอียดเป็นระยะ ความสม่ำเสมอช่วยสร้างความมั่นคงทีละน้อย",
    en: {
      theme: "working steadily and carefully",
      guidance: "Plan steps you can carry out consistently and review the details as you go. Regular effort can build stability over time."
    }
  },
  {
    name: "Queen of Pentacles", file: "queen OF PENTACLES.png",
    thai: "ราชินีถือเหรียญ", theme: "การดูแลความเป็นอยู่และใช้ทรัพยากรอย่างพอดี",
    guidance: "ให้ความสำคัญกับการดูแลสิ่งจำเป็นรอบตัวและจัดการทรัพยากรตามกำลัง เพื่อให้ทั้งตนเองและผู้ที่เกี่ยวข้องอยู่ได้อย่างมั่นคง",
    en: {
      theme: "caring for daily needs and using resources wisely",
      guidance: "Make time for basic needs and manage what you have within your means. That can help you and the people around you stay on steady footing."
    }
  },
  {
    name: "King of Pentacles", file: "king OF PENTACLES.png",
    thai: "ราชาถือเหรียญ", theme: "การบริหารทรัพยากรอย่างมั่นคง",
    guidance: "ให้ความสำคัญกับแผนที่รองรับระยะยาวและการรับผิดชอบต่อสิ่งที่ดูแล ใช้ทรัพยากรที่มีอย่างรอบคอบเพื่อให้เกิดคุณค่าต่อเนื่อง",
    en: {
      theme: "managing resources for the long term",
      guidance: "Use a plan that supports your responsibilities over time. Taking care of the resources you oversee can help them continue to provide value."
    }
  },
];
