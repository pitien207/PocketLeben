import type { Localized } from '../i18n/localized'

/**
 * Paperwork mini-games (story 2.1): German letters (CV + motivation letter, the email to cô Lan,
 * the Remonstration), the 8-field Auslandsportal form, and documents in which you look for
 * the important (or suspicious) clauses.
 */

const L = (vi: string, en: string, de?: string): Localized => ({ vi, en, de })

// --- Letters: for each part pick the sentence that is correct German and the right tone. ----------

export interface LetterPart {
  /** What this part of the letter is for. */
  prompt: Localized
  /** German sentences; `ok` marks the right one. */
  options: { de: string; ok?: boolean; why?: Localized }[]
}

export interface LetterSet {
  title: Localized
  /** Shown above the letter. */
  intro: Localized
  passScore: number
  parts: LetterPart[]
}

const GRAMMAR = L('Sai ngữ pháp', 'Grammar mistake', 'Grammatikfehler')
const TONE = L('Không hợp với thư trang trọng', 'Wrong tone for a formal letter', 'Falscher Ton')
const LIE = L('Nói quá sự thật — lãnh sự sẽ hỏi lại!', 'Exaggerated — the consul will ask!', 'Übertrieben')

export const LETTER_SETS = {
  cv: {
    title: L('CV + thư động lực', 'CV + motivation letter', 'Lebenslauf + Motivationsschreiben'),
    intro: L('Ghép thư động lực bằng tiếng Đức: mỗi phần chọn câu đúng ngữ pháp, đúng giọng thư.', 'Build your motivation letter in German: pick the correct, polite sentence for each part.'),
    passScore: 0.67,
    parts: [
      {
        prompt: L('Lời chào đầu thư', 'Greeting'),
        options: [{ de: 'Sehr geehrte Damen und Herren,', ok: true }, { de: 'Hallo Leute!', why: TONE }, { de: 'Sehr geehrter Damen und Herren,', why: GRAMMAR }],
      },
      {
        prompt: L('Mở đầu: em xin gì', 'Opening: what you apply for'),
        options: [
          { de: 'hiermit bewerbe ich mich bei Ihnen.', ok: true },
          { de: 'hiermit ich bewerbe mich bei Ihnen.', why: GRAMMAR },
          { de: 'ich will nach Deutschland, weil dort ist es schön.', why: TONE },
        ],
      },
      {
        prompt: L('Trình độ tiếng Đức', 'Your German'),
        options: [
          { de: 'Ich habe das Goethe-Zertifikat B1.', ok: true },
          { de: 'Ich habe B1-Zertifikat gemacht haben.', why: GRAMMAR },
          { de: 'Ich spreche perfekt Deutsch, Englisch und Französisch.', why: LIE },
        ],
      },
      {
        prompt: L('Vì sao em chọn nghề này', 'Why this field'),
        options: [
          { de: 'Ich möchte Menschen helfen und in der Pflege arbeiten.', ok: true },
          { de: 'Ich möchte in der Pflege arbeiten, weil ich helfe gern Menschen.', why: GRAMMAR },
          { de: 'Ich möchte viel Geld verdienen und reisen.', why: TONE },
        ],
      },
      {
        prompt: L('Một dòng trong Lebenslauf', 'A line of the CV'),
        options: [
          { de: '2025: Abitur, Hà Nội (Note 8,2)', ok: true },
          { de: '2025: Abitur, beste Schülerin von ganz Vietnam', why: LIE },
          { de: 'Abitur 2025 gemacht ich habe', why: GRAMMAR },
        ],
      },
      {
        prompt: L('Lời chào cuối thư', 'Closing'),
        options: [{ de: 'Mit freundlichen Grüßen', ok: true }, { de: 'Mit freundlichem Grüßen', why: GRAMMAR }, { de: 'Tschüss und Küsschen', why: TONE }],
      },
    ],
  },
  lanEmail: {
    title: L('Email gửi cô Lan', 'Email to cô Lan', 'E-Mail an Frau Lan'),
    intro: L('Viết email bằng tiếng Đức (B1) nhờ cô Lan ở Leipzig bảo lãnh tài chính.', 'Write a German (B1) email asking cô Lan in Leipzig for a financial guarantee.'),
    passScore: 0.6,
    parts: [
      {
        prompt: L('Lời chào', 'Greeting'),
        options: [{ de: 'Liebe Frau Lan,', ok: true }, { de: 'Hey Lan!!', why: TONE }, { de: 'Lieber Frau Lan,', why: GRAMMAR }],
      },
      {
        prompt: L('Em là ai', 'Who you are'),
        options: [
          { de: 'Herr Hưng aus der Buchhandlung in Hà Nội hat mir Ihre Adresse gegeben.', ok: true },
          { de: 'Herr Hưng hat gegeben mir Ihre Adresse.', why: GRAMMAR },
          { de: 'Ich habe Ihre Adresse im Internet gefunden.', why: L('Cô Lan sẽ nghĩ đây là thư rác', 'She’ll think it’s spam', 'Klingt nach Spam') },
        ],
      },
      {
        prompt: L('Em cần gì', 'What you need'),
        options: [
          { de: 'Ich möchte in Deutschland Pflege studieren und brauche eine Verpflichtungserklärung.', ok: true },
          { de: 'Können Sie mir bitte 12.000 Euro schicken?', why: L('Không phải xin tiền, mà xin giấy bảo lãnh', 'You need a guarantee, not cash', 'Es geht um eine Erklärung, nicht um Geld') },
          { de: 'Ich möchte studieren in Deutschland Pflege.', why: GRAMMAR },
        ],
      },
      {
        prompt: L('Cảm ơn', 'Thanks'),
        options: [
          { de: 'Ich weiß, dass das eine große Bitte ist. Vielen Dank, dass Sie darüber nachdenken.', ok: true },
          { de: 'Ich weiß, dass das ist eine große Bitte.', why: GRAMMAR },
          { de: 'Bitte antworten Sie schnell, ich habe keine Zeit.', why: TONE },
        ],
      },
      {
        prompt: L('Lời chào cuối', 'Closing'),
        options: [{ de: 'Herzliche Grüße aus Hà Nội', ok: true }, { de: 'Bye bye', why: TONE }, { de: 'Herzlichen Grüße aus Hà Nội', why: GRAMMAR }],
      },
    ],
  },
  remo: {
    title: L('Đơn khiếu nại (Remonstration)', 'Remonstration letter', 'Remonstration'),
    intro: L('Viết thư trang trọng đề nghị Đại sứ quán xét lại hồ sơ. Lịch sự, rõ ràng, có giấy tờ kèm theo.', 'Write a formal letter asking the embassy to review your file. Polite, clear, with documents attached.'),
    passScore: 0.8,
    parts: [
      {
        prompt: L('Tiêu đề', 'Subject'),
        options: [
          { de: 'Remonstration gegen die Ablehnung meines Visumantrags', ok: true },
          { de: 'Warum kein Visum???', why: TONE },
          { de: 'Beschwerde über Frau Lehmann', why: TONE },
        ],
      },
      {
        prompt: L('Lời chào', 'Greeting'),
        options: [{ de: 'Sehr geehrte Damen und Herren,', ok: true }, { de: 'Liebe Botschaft,', why: TONE }, { de: 'Sehr geehrte Dame und Herren,', why: GRAMMAR }],
      },
      {
        prompt: L('Nêu sự việc', 'What happened'),
        options: [
          { de: 'mein Antrag auf ein nationales Visum wurde leider abgelehnt.', ok: true },
          { de: 'Sie haben mein Visum falsch abgelehnt!', why: TONE },
          { de: 'mein Antrag auf ein nationales Visum wurde leider ablehnen.', why: GRAMMAR },
        ],
      },
      {
        prompt: L('Bằng chứng', 'Evidence'),
        options: [
          { de: 'Ich lege meine Unterlagen und das B1-Zertifikat noch einmal bei.', ok: true },
          { de: 'Ich habe keine neuen Unterlagen, aber ich will das Visum.', why: L('Không có lý do để xét lại', 'No reason to review', 'Kein Grund zur Prüfung') },
          { de: 'Ich lege bei meine Unterlagen noch einmal.', why: GRAMMAR },
        ],
      },
      {
        prompt: L('Đề nghị', 'Request'),
        options: [
          { de: 'Ich bitte Sie, meinen Antrag erneut zu prüfen.', ok: true },
          { de: 'Sie müssen mir sofort das Visum geben.', why: TONE },
          { de: 'Ich bitte Sie, mein Antrag erneut prüfen.', why: GRAMMAR },
        ],
      },
      {
        prompt: L('Lời chào cuối', 'Closing'),
        options: [{ de: 'Mit freundlichen Grüßen', ok: true }, { de: 'Danke im voraus und tschüss', why: TONE }, { de: 'Mit freundliche Grüßen', why: GRAMMAR }],
      },
    ],
  },
  // 1.53 — German post (systems/dePost.ts)
  gezWg: {
    title: L('Trả lời thư Rundfunkbeitrag', 'Reply to the broadcasting fee letter', 'Antwort an den Beitragsservice'),
    intro: L(
      'Beitragsservice đòi bạn đóng phí phát thanh 18,36 €/tháng. Nhưng mỗi căn hộ chỉ đóng MỘT lần — Lena đã đóng cho cả WG. Viết thư báo cho họ.',
      'The Beitragsservice wants €18.36 a month from you. But each flat pays only ONCE — Lena already pays for the WG. Tell them.',
    ),
    passScore: 0.8,
    parts: [
      {
        prompt: L('Tiêu đề thư', 'Subject'),
        options: [
          { de: 'Betreff: Ihr Schreiben vom 3. – Wohnung bereits angemeldet', ok: true },
          { de: 'Betreff: Ich zahle nicht!!!', why: TONE },
          { de: 'Betreff: Kündigung meines Fernsehers', why: L('Phí tính theo căn hộ, không theo TV', 'The fee is per flat, not per TV', 'Der Beitrag gilt pro Wohnung') },
        ],
      },
      {
        prompt: L('Lời chào', 'Greeting'),
        options: [{ de: 'Sehr geehrte Damen und Herren,', ok: true }, { de: 'Hallo GEZ,', why: TONE }, { de: 'Sehr geehrter Damen und Herren,', why: GRAMMAR }],
      },
      {
        prompt: L('Ai đã đóng phí cho căn hộ', 'Who already pays for the flat'),
        options: [
          { de: 'für meine Wohnung zahlt bereits meine Mitbewohnerin Lena Hoffmann den Rundfunkbeitrag.', ok: true },
          { de: 'für meine Wohnung zahlt bereits meine Mitbewohnerin Lena Hoffmann der Rundfunkbeitrag.', why: GRAMMAR },
          { de: 'ich habe keinen Fernseher, also zahle ich nichts.', why: L('Không có TV vẫn phải đóng — phí tính theo căn hộ', 'No TV still pays — the fee is per flat', 'Auch ohne Fernseher – der Beitrag gilt pro Wohnung') },
        ],
      },
      {
        prompt: L('Mã số đóng phí của Lena', 'Lena’s contribution number'),
        options: [
          { de: 'Ihre Beitragsnummer lautet 482 157 903.', ok: true },
          { de: 'Ihre Beitragsnummer weiß ich nicht, fragen Sie sie selbst.', why: TONE },
          { de: 'Ihre Beitragsnummer lautet ist 482 157 903.', why: GRAMMAR },
        ],
      },
      {
        prompt: L('Đề nghị', 'Request'),
        options: [
          { de: 'Bitte bestätigen Sie mir, dass ich keinen eigenen Beitrag zahlen muss.', ok: true },
          { de: 'Bitte schicken Sie mir mein Geld zurück, sofort.', why: TONE },
          { de: 'Bitte bestätigen Sie mir, dass ich muss keinen Beitrag zahlen.', why: GRAMMAR },
        ],
      },
      {
        prompt: L('Lời chào cuối', 'Closing'),
        options: [{ de: 'Mit freundlichen Grüßen', ok: true }, { de: 'Viele Küsse', why: TONE }, { de: 'Mit freundlichem Grüße', why: GRAMMAR }],
      },
    ],
  },
  kuendigung: {
    title: L('Thư Kündigung (hủy hợp đồng)', 'Cancellation letter', 'Kündigungsschreiben'),
    intro: L(
      'Tháng tập thử miễn phí ở phòng gym FitFabrik sắp hết — nếu không hủy bằng văn bản, hợp đồng tự gia hạn 24 tháng × 29,90 €. Viết thư Kündigung.',
      'The free trial month at the FitFabrik gym ends soon — without a written cancellation it renews for 24 months × €29.90. Write the Kündigung.',
    ),
    passScore: 0.8,
    parts: [
      {
        prompt: L('Tiêu đề thư', 'Subject'),
        options: [
          { de: 'Betreff: Kündigung meiner Mitgliedschaft, Mitgliedsnummer 20-77143', ok: true },
          { de: 'Betreff: Ich komme nicht mehr', why: L('Phải ghi rõ "Kündigung" và số hội viên', 'Say “Kündigung” and the member number', 'Kündigung und Mitgliedsnummer fehlen') },
          { de: 'Betreff: Kündigung meinem Mitgliedschaft', why: GRAMMAR },
        ],
      },
      {
        prompt: L('Lời chào', 'Greeting'),
        options: [{ de: 'Sehr geehrte Damen und Herren,', ok: true }, { de: 'Hey FitFabrik-Team!', why: TONE }, { de: 'Sehr geehrten Damen und Herren,', why: GRAMMAR }],
      },
      {
        prompt: L('Nói rõ là hủy, đúng hạn', 'Say you cancel, on time'),
        options: [
          { de: 'hiermit kündige ich meine Mitgliedschaft fristgerecht zum nächstmöglichen Zeitpunkt.', ok: true },
          { de: 'vielleicht möchte ich meine Mitgliedschaft eventuell beenden.', why: L('Nói "có lẽ" thì không phải là hủy', '“Maybe” is not a cancellation', '„Vielleicht“ ist keine Kündigung') },
          { de: 'hiermit ich kündige meine Mitgliedschaft fristgerecht.', why: GRAMMAR },
        ],
      },
      {
        prompt: L('Đòi xác nhận', 'Ask for confirmation'),
        options: [
          { de: 'Bitte bestätigen Sie mir die Kündigung schriftlich.', ok: true },
          { de: 'Rufen Sie mich nicht an, ich gehe nie ans Telefon.', why: TONE },
          { de: 'Bitte bestätigen Sie mir die Kündigung schriftlichen.', why: GRAMMAR },
        ],
      },
      {
        prompt: L('Chuyện tiền', 'About the money'),
        options: [
          { de: 'Einer weiteren Abbuchung von meinem Konto widerspreche ich.', ok: true },
          { de: 'Ich habe kein Geld, deshalb zahle ich nicht.', why: L('Không liên quan — chỉ cần hủy đúng hạn', 'Beside the point — just cancel in time', 'Nicht relevant') },
          { de: 'Einer weiteren Abbuchung von meinem Konto widerspreche ich nicht.', why: L('Câu này lại cho họ trừ tiền tiếp!', 'This lets them keep charging!', 'Damit erlauben Sie weitere Abbuchungen!') },
        ],
      },
      {
        prompt: L('Lời chào cuối + chữ ký', 'Closing + signature'),
        options: [
          { de: 'Mit freundlichen Grüßen – (Unterschrift)', ok: true },
          { de: 'Ciao!', why: TONE },
          { de: 'Mit freundlichen Grüßen (ohne Unterschrift, per WhatsApp)', why: L('Kündigung cần chữ ký, gửi bằng văn bản', 'Needs a signature, in writing', 'Schriftform mit Unterschrift') },
        ],
      },
    ],
  },
  ausbBewerbung: {
    title: L('Thư xin học nghề (Bewerbung)', 'Apprenticeship application', 'Bewerbung um einen Ausbildungsplatz'),
    intro: L('Ở Đức, học nghề nào cũng bắt đầu bằng một lá thư Bewerbung. Chọn câu đúng ngữ pháp, đúng giọng.', 'Every apprenticeship starts with a Bewerbung. Pick the correct, polite sentence.'),
    passScore: 0.6,
    parts: [
      {
        prompt: L('Tiêu đề', 'Subject'),
        options: [
          { de: 'Bewerbung um einen Ausbildungsplatz ab sofort', ok: true },
          { de: 'Ich will Job!!!', why: TONE },
          { de: 'Bewerbung um einen Ausbildungsplatzes', why: GRAMMAR },
        ],
      },
      {
        prompt: L('Lời chào', 'Greeting'),
        options: [{ de: 'Sehr geehrte Frau Schmidt,', ok: true }, { de: 'Hi Frau Schmidt :)', why: TONE }, { de: 'Sehr geehrter Frau Schmidt,', why: GRAMMAR }],
      },
      {
        prompt: L('Mở đầu', 'Opening'),
        options: [
          { de: 'mit großem Interesse habe ich Ihre Anzeige gelesen.', ok: true },
          { de: 'mit großem Interesse ich habe Ihre Anzeige gelesen.', why: GRAMMAR },
          { de: 'ein Freund sagt, Sie zahlen gut.', why: TONE },
        ],
      },
      {
        prompt: L('Kinh nghiệm của bạn', 'Your experience'),
        options: [
          { de: 'In Vietnam habe ich neben der Schule gearbeitet und viel gelernt.', ok: true },
          { de: 'In Vietnam ich habe neben der Schule gearbeitet.', why: GRAMMAR },
          { de: 'Ich bin der beste Arbeiter der Welt.', why: LIE },
        ],
      },
      {
        prompt: L('Kết thư', 'Closing line'),
        options: [
          { de: 'Über eine Einladung zum Vorstellungsgespräch freue ich mich sehr.', ok: true },
          { de: 'Rufen Sie mich an, wenn Sie wollen, oder nicht.', why: TONE },
          { de: 'Über eine Einladung zum Vorstellungsgespräch freue ich mir sehr.', why: GRAMMAR },
        ],
      },
    ],
  },
} satisfies Record<string, LetterSet>

export type LetterSetId = keyof typeof LETTER_SETS

// --- Auslandsportal: copy the passport into the form. -----------------------------------------------

/** What the passport says (shown above the form). */
export const PASSPORT_DATA = {
  surname: 'NGUYỄN',
  given: 'MINH AN',
  birth: '14.03.2006',
  number: 'C4271936',
}

export interface FormField {
  label: string
  hint: Localized
  /** The first option is the right one (they are shuffled on screen). */
  options: string[] | { studium: string[]; ausbildung: string[] }
}

export const PORTAL_FIELDS: FormField[] = [
  { label: 'Familienname', hint: L('Họ', 'Surname'), options: ['NGUYEN', 'MINH AN', 'NGUYEN MINH AN'] },
  { label: 'Vorname(n)', hint: L('Tên đệm và tên', 'Given names'), options: ['MINH AN', 'NGUYEN', 'AN'] },
  { label: 'Geburtsdatum', hint: L('Ngày sinh (TT.MM.JJJJ)', 'Date of birth (DD.MM.YYYY)'), options: ['14.03.2006', '03.14.2006', '14.03.2003'] },
  { label: 'Reisepassnummer', hint: L('Số hộ chiếu', 'Passport number'), options: ['C4271936', 'C4721936', 'C427193'] },
  {
    label: 'Zweck des Aufenthalts',
    hint: L('Mục đích', 'Purpose'),
    options: {
      ausbildung: ['Berufsausbildung (§ 16a AufenthG)', 'Studium (§ 16b AufenthG)', 'Tourismus / Besuch'],
      studium: ['Studium / Studienkolleg (§ 16b AufenthG)', 'Berufsausbildung (§ 16a AufenthG)', 'Tourismus / Besuch'],
    },
  },
  {
    label: 'Anschrift in Deutschland',
    hint: L('Địa chỉ ở Đức', 'Address in Germany'),
    options: {
      ausbildung: ['Pflegeheim Sonnenhof, München', 'Hotel am Flughafen München', 'Noch unbekannt'],
      studium: ['Studienkolleg München (Wohnheim)', 'Hotel am Flughafen München', 'Noch unbekannt'],
    },
  },
  { label: 'Geplante Einreise', hint: L('Ngày dự kiến nhập cảnh', 'Planned entry'), options: ['in 4 Wochen', 'gestern', 'irgendwann'] },
  { label: 'Ort der Antragstellung', hint: L('Nơi nộp hồ sơ', 'Where you apply'), options: ['Hanoi (VFS Global)', 'Berlin', 'Ho-Chi-Minh-Stadt'] },
]

// --- Documents with clauses to find --------------------------------------------------------------

export interface ClauseDoc {
  title: Localized
  /** What to look for. */
  task: Localized
  /** `de` = the German original shown big (the Localized text becomes a small gloss under it). */
  lines: { text: Localized; de?: string; mark?: Localized }[]
  /** Wrong taps allowed. */
  mistakes: number
}

/** A German line with a Vietnamese gloss (en = vi: only vi is shown). */
const D = (de: string, vi: string, mark?: Localized) => ({ de, text: L(vi, vi), mark })

export const CLAUSE_DOCS = {
  cauNoi: {
    title: L('Hợp đồng Chương trình Cầu nối Sonnenhof', 'Sonnenhof bridge programme contract', 'Vertrag Brückenprogramm Sonnenhof'),
    task: L('Tìm 3 điều khoản quan trọng nhất: lương, thời hạn ràng buộc, số tiền phải hoàn lại.', 'Find the 3 key clauses: salary, how long you are bound, what you would pay back.'),
    mistakes: 2,
    lines: [
      { text: L('Arbeitgeber: Pflegeheim Sonnenhof GmbH, München (Deutschland)', 'Employer: Sonnenhof care home, München (Germany)') },
      { text: L('Sonnenhof trả: học phí B1, lệ phí thi B1, vé máy bay Hà Nội → München.', 'Sonnenhof pays: B1 course, B1 exam fee, flight Hà Nội → München.') },
      { text: L('Ausbildungsvergütung: 1.490 € brutto/Monat im 1. Jahr (≈ 1.150 € netto).', 'Training pay: €1,490 gross per month in year 1 (≈ €1,150 net).'), mark: L('Lương: ghi rõ trước thuế và sau thuế', 'Salary: gross and net stated') },
      { text: L('Probezeit: 6 Monate. Urlaub: 30 Tage im Jahr.', 'Probation: 6 months. Holidays: 30 days a year.') },
      { text: L('Nach dem Abschluss: 2 Jahre Arbeit als Pflegefachkraft im Sonnenhof.', 'After graduating: 2 years as a nurse at Sonnenhof.'), mark: L('Thời hạn ràng buộc: 2 năm sau tốt nghiệp', 'Bound for 2 years after graduating') },
      { text: L('Arbeitszeit: 38,5 Stunden pro Woche, Schichtdienst.', 'Working time: 38.5 hours a week, shifts.') },
      { text: L('Bei Kündigung vorher: anteilige Rückzahlung der Kosten, höchstens 3.000 €.', 'If you quit earlier: you repay part of the costs, at most €3,000.'), mark: L('Hoàn lại: tối đa 3.000 €, theo tỷ lệ', 'Repayment: at most €3,000, pro rata') },
      { text: L('Gerichtsstand: München. Vertrag auf Deutsch und Vietnamesisch.', 'Jurisdiction: München. Contract in German and Vietnamese.') },
    ],
  },
  hoangKim: {
    title: L('Hợp đồng dịch vụ — Công ty Hoàng Kim', 'Service contract — Hoàng Kim company', 'Dienstleistungsvertrag — Hoàng Kim'),
    task: L('Tìm 3 dấu hiệu lừa đảo trong tờ hợp đồng.', 'Find 3 signs of a scam in this contract.'),
    mistakes: 2,
    lines: [
      { text: L('Bên A: Công ty TNHH Hoàng Kim. Bên B: học viên.', 'Party A: Hoàng Kim Ltd. Party B: the student.') },
      { text: L('Nơi làm việc: một đối tác uy tín tại CHLB Đức.', 'Workplace: a reputable partner in Germany.'), mark: L('Không ghi tên chủ ở Đức!', 'No German employer named!') },
      { text: L('Ngành: điều dưỡng hoặc nhà hàng (tùy sắp xếp).', 'Field: nursing or restaurant (as arranged).') },
      { text: L('Mức lương: 100 triệu đồng/tháng.', 'Salary: 100 million đồng a month.'), mark: L('Không nói trước thuế hay sau thuế', 'Doesn’t say gross or net') },
      { text: L('Thời gian xuất cảnh dự kiến: 3–6 tháng sau khi ký.', 'Expected departure: 3–6 months after signing.') },
      { text: L('Phí dịch vụ: 250.000.000đ, đóng trước 70%. Phí không hoàn lại trong mọi trường hợp.', 'Service fee: 250,000,000đ, 70% up front. Not refundable in any case.'), mark: L('Phí không hoàn lại', 'Non-refundable fee') },
      { text: L('Học viên tự học tiếng Đức theo hướng dẫn của công ty.', 'The student learns German following the company’s advice.') },
      { text: L('Hợp đồng lập thành 2 bản tiếng Việt.', 'Two copies, in Vietnamese.') },
    ],
  },
  // 1.53 — German post and the flat contract (German original + Vietnamese gloss)
  amtBrief: {
    title: L('Thư của Bürgeramt', 'Letter from the Bürgeramt', 'Schreiben des Bürgeramts'),
    task: L('Tìm 3 điều phải làm: thiếu giấy gì, hạn đến khi nào, nộp bằng cách nào.', 'Find the 3 things to do: what is missing, by when, how to send it.'),
    mistakes: 2,
    lines: [
      D('Landeshauptstadt – Bürgeramt, Kreisverwaltungsreferat', 'Ủy ban thành phố – Văn phòng công dân'),
      D('Betreff: Ihre Anmeldung vom letzten Monat – Anhörung', 'V/v: đăng ký cư trú của bạn tháng trước – thư hỏi ý kiến'),
      D('Bei Ihrer Anmeldung fehlt die Wohnungsgeberbestätigung.', 'Hồ sơ đăng ký thiếu Giấy xác nhận của chủ nhà.', L('Thiếu giấy: Wohnungsgeberbestätigung (chủ nhà ký)', 'Missing: the landlord’s confirmation')),
      D('Die Anmeldung ist eine gesetzliche Pflicht (§ 17 BMG).', 'Đăng ký cư trú là nghĩa vụ theo luật.'),
      D('Bitte reichen Sie das Dokument innerhalb von 14 Tagen nach.', 'Hãy nộp bổ sung trong vòng 14 ngày.', L('Hạn: 14 ngày', 'Deadline: 14 days')),
      D('Sie können es per Post oder über das Online-Postfach senden.', 'Có thể gửi qua bưu điện hoặc hộp thư trực tuyến.', L('Cách nộp: bưu điện hoặc online', 'How: by post or online')),
      D('Unsere Sprechzeiten: Mo–Fr 7:30–12:00 Uhr.', 'Giờ tiếp dân: thứ Hai–thứ Sáu 7:30–12:00.'),
      D('Mit freundlichen Grüßen – Ihr Bürgeramt', 'Trân trọng – Bürgeramt'),
    ],
  },
  gezBescheid: {
    title: L('Thư Rundfunkbeitrag (căn hộ riêng)', 'Broadcasting fee (own flat)', 'Rundfunkbeitrag'),
    task: L('Căn hộ riêng thì phải đóng. Tìm 3 thứ: số tiền mỗi quý, hạn đóng, mã số đóng phí.', 'Your own flat must pay. Find: amount per quarter, due date, contribution number.'),
    mistakes: 2,
    lines: [
      D('ARD ZDF Deutschlandradio – Beitragsservice', 'Dịch vụ thu phí phát thanh truyền hình'),
      D('Anmeldung Ihrer Wohnung zum Rundfunkbeitrag', 'Đăng ký căn hộ của bạn đóng phí phát thanh'),
      D('Der Beitrag beträgt 18,36 € pro Monat und Wohnung.', 'Phí là 18,36 € mỗi tháng mỗi căn hộ.'),
      D('Zahlbar vierteljährlich: 55,08 €.', 'Đóng theo quý: 55,08 €.', L('Số tiền: 55,08 € mỗi quý', 'Amount: €55.08 a quarter')),
      D('Fällig zur Mitte des Quartals, spätestens am 15.', 'Đến hạn giữa quý, chậm nhất ngày 15.', L('Hạn: ngày 15 giữa quý', 'Due: the 15th, mid-quarter')),
      D('Ihre Beitragsnummer: 517 204 668', 'Mã số đóng phí của bạn: 517 204 668', L('Mã số: luôn ghi khi chuyển khoản', 'Number: write it on every payment')),
      D('Studierende mit BAföG können eine Befreiung beantragen.', 'Sinh viên nhận BAföG có thể xin miễn.'),
      D('Bei Fragen: www.rundfunkbeitrag.de', 'Thắc mắc: trang web Rundfunkbeitrag'),
    ],
  },
  mietvertrag: {
    title: L('Hợp đồng thuê nhà (Mietvertrag)', 'Rental contract', 'Mietvertrag'),
    task: L('Chủ nhà cài 4 điều khoản trái luật. Tìm hết trước khi ký!', 'The landlord slipped in 4 illegal clauses. Find them all before you sign!'),
    mistakes: 2,
    lines: [
      D('Mietobjekt: 2-Zimmer-Wohnung, 3. OG links, 48 m².', 'Căn hộ 2 phòng, tầng 3 bên trái, 48 m².'),
      D('Kaltmiete: 560 €, Nebenkosten-Vorauszahlung: 130 €.', 'Tiền nhà: 560 €, tạm ứng phí phụ: 130 €.'),
      D('Kaution: fünf Monatskaltmieten (2.800 €), sofort bar.', 'Tiền cọc: 5 tháng tiền nhà (2.800 €), trả ngay tiền mặt.', L('Trái luật: cọc tối đa 3 tháng, được trả góp 3 lần', 'Illegal: deposit max 3 months, payable in 3 parts')),
      D('Der Mieter darf keine Übernachtungsgäste empfangen.', 'Người thuê không được cho khách ngủ lại.', L('Trái luật: không được cấm khách ngủ lại', 'Illegal: guests cannot be banned')),
      D('Die Hausordnung ist Bestandteil dieses Vertrags.', 'Nội quy tòa nhà là một phần của hợp đồng.'),
      D('Der Mieter muss alle 2 Jahre alle Räume streichen lassen, egal in welchem Zustand.', 'Người thuê phải sơn lại tất cả phòng mỗi 2 năm, dù tình trạng thế nào.', L('Trái luật: hạn sơn cứng nhắc là vô hiệu', 'Illegal: fixed repainting deadlines are void')),
      D('Kündigungsfrist für den Mieter: 12 Monate.', 'Thời hạn báo hủy của người thuê: 12 tháng.', L('Trái luật: người thuê chỉ cần báo trước 3 tháng', 'Illegal: tenants give 3 months’ notice')),
      D('Haustiere (Hund, Katze) nur nach Absprache mit dem Vermieter.', 'Nuôi chó, mèo phải hỏi chủ nhà trước.'),
      D('Mülltrennung: Papier, Bio, Gelber Sack, Restmüll.', 'Phân loại rác: giấy, rác hữu cơ, túi vàng, rác còn lại.'),
    ],
  },
} satisfies Record<string, ClauseDoc>

export type ClauseDocId = keyof typeof CLAUSE_DOCS

// --- 1.53 German forms: copy a source document into a form (Steuererklärung) -------------------------

export interface DeForm {
  title: Localized
  intro: Localized
  /** The paper you copy from. */
  source: { head: string; rows: [string, string][] }
  /** The first option is the right one (shuffled on screen). */
  fields: { label: string; hint: Localized; options: string[] }[]
}

export const DE_FORMS = {
  steuer: {
    title: L('Khai thuế (Steuererklärung) qua ELSTER', 'Tax return via ELSTER', 'Steuererklärung (ELSTER)'),
    intro: L(
      'Chép số liệu từ giấy Lohnsteuerbescheinigung vào ELSTER. Khai đúng thì Finanzamt trả lại tiền thuế đóng dư.',
      'Copy the numbers from your wage tax certificate into ELSTER. Get them right and the tax office refunds what you overpaid.',
    ),
    source: {
      head: 'Lohnsteuerbescheinigung',
      rows: [
        ['Steuer-ID', '58 204 917 336'],
        ['Steuerklasse', 'I'],
        ['Bruttoarbeitslohn', '17.880,00 €'],
        ['Einbehaltene Lohnsteuer', '1.214,00 €'],
        ['Kirchensteuer', '0,00 € (keine Konfession)'],
        ['Arbeitsweg', '12 km · 220 Tage'],
        ['Arbeitsmittel', 'Laptop 499 € · Arbeitsschuhe 89 €'],
      ],
    },
    fields: [
      { label: 'Steuerliche Identifikationsnummer', hint: L('Mã số thuế', 'Tax ID'), options: ['58 204 917 336', '58 204 971 336', '17.880,00'] },
      { label: 'Steuerklasse', hint: L('Bậc thuế (độc thân = I)', 'Tax class (single = I)'), options: ['I', 'III', 'V'] },
      { label: 'Bruttoarbeitslohn', hint: L('Tổng lương trước thuế', 'Gross wages'), options: ['17.880,00 €', '1.214,00 €', '14.880,00 €'] },
      { label: 'Einbehaltene Lohnsteuer', hint: L('Thuế đã bị trừ', 'Tax already withheld'), options: ['1.214,00 €', '17.880,00 €', '0,00 €'] },
      { label: 'Religionszugehörigkeit', hint: L('Tôn giáo (đóng thuế nhà thờ?)', 'Religion (church tax?)'), options: ['keine', 'römisch-katholisch', 'evangelisch'] },
      { label: 'Entfernung Wohnung – Arbeit', hint: L('Quãng đường đi làm (km)', 'Distance to work (km)'), options: ['12 km', '24 km', '220 km'] },
      { label: 'Arbeitstage', hint: L('Số ngày đi làm', 'Working days'), options: ['220', '365', '12'] },
      { label: 'Arbeitsmittel', hint: L('Đồ dùng cho công việc', 'Work equipment'), options: ['588 €', '499 €', '1.214 €'] },
    ],
  },
} satisfies Record<string, DeForm>

export type DeFormId = keyof typeof DE_FORMS
