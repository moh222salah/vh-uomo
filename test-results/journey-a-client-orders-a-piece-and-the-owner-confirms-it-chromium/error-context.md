# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: journey.spec.ts >> a client orders a piece and the owner confirms it
- Location: e2e/journey.spec.ts:25:1

# Error details

```
Test timeout of 60000ms exceeded.
```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - link "تخطَّ إلى المحتوى" [ref=f1e2] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=f1e3]:
    - generic [ref=f1e4]:
      - link "VH Uomo" [ref=f1e5] [cursor=pointer]:
        - /url: /
        - generic [ref=f1e6]: VH
        - generic [ref=f1e7]: Uomo
      - navigation [ref=f1e8]:
        - link "المجموعات" [ref=f1e9] [cursor=pointer]:
          - /url: /%D8%A7%D9%84%D9%85%D8%AC%D9%85%D9%88%D8%B9%D8%A7%D8%AA
        - link "الأتيليه" [ref=f1e10] [cursor=pointer]:
          - /url: /%D8%A7%D9%84%D8%A3%D8%AA%D9%8A%D9%84%D9%8A%D9%87
        - link "VH بريفيه" [ref=f1e11] [cursor=pointer]:
          - /url: /%D8%A8%D8%B1%D9%8A%D9%81%D9%8A%D9%87
        - link "الإرجاع" [ref=f1e12] [cursor=pointer]:
          - /url: /%D8%A7%D9%84%D8%A5%D8%B1%D8%AC%D8%A7%D8%B9
        - link "حسابي" [ref=f1e13] [cursor=pointer]:
          - /url: /%D8%AD%D8%B3%D8%A7%D8%A8%D9%8A
      - generic [ref=f1e14]:
        - button "English" [ref=f1e16]
        - link "السلة 00" [ref=f1e17] [cursor=pointer]:
          - /url: /%D8%A7%D9%84%D8%B3%D9%84%D8%A9
          - generic [ref=f1e18]: السلة
          - generic [ref=f1e19]: "00"
  - main [ref=f1e20]:
    - generic [ref=f1e22]:
      - navigation [ref=f1e23]:
        - link "المجموعات" [ref=f1e24] [cursor=pointer]:
          - /url: /%D8%A7%D9%84%D9%85%D8%AC%D9%85%D9%88%D8%B9%D8%A7%D8%AA
        - text: /
        - link "بدل رسمية" [ref=f1e25] [cursor=pointer]:
          - /url: /%D8%A7%D9%84%D9%85%D8%AC%D9%85%D9%88%D8%B9%D8%A7%D8%AA/formal-suits
      - generic [ref=f1e26]:
        - generic [ref=f1e29]:
          - img "رجل يرتدي جاكيت كحلي بصف واحد وقميص أبيض مفتوح الياقة" [ref=f1e30]
          - generic [ref=f1e31]: Vitale Barberis Canonico
        - generic [ref=f1e32]:
          - heading "بدلة أشرف قطعتين" [level=1] [ref=f1e33]
          - paragraph [ref=f1e34]: ‏٢٨٬٥٠٠ ج.م.‏
          - paragraph [ref=f1e35]: جاكيت نصف مبطن وبنطلون مستقيم من صوف كحلي سوبر ١٢٠.
          - generic [ref=f1e36]:
            - generic [ref=f1e37]:
              - generic [ref=f1e38]: اللون
              - generic [ref=f1e39]:
                - button "فحمي"
                - button "كحلي منتصف الليل"
                - generic [ref=f1e40]: فحمي
            - generic [ref=f1e41]:
              - generic [ref=f1e42]: المقاس
              - generic [ref=f1e43]:
                - button "46" [ref=f1e44]
                - button "48" [ref=f1e45]
                - button "50" [ref=f1e46]
                - button "52" [ref=f1e47]
                - button "54" [ref=f1e48]
                - button "56" [ref=f1e49]
              - paragraph [ref=f1e50]: بقيت قطع قليلة · 1 متوفر
            - generic [ref=f1e51]:
              - generic [ref=f1e52]: سلتك
              - combobox "سلتك" [ref=f1e53]:
                - option "1" [selected]
              - generic [ref=f1e54]: ‏٢٨٬٥٠٠ ج.م.‏
            - button "أضف إلى السلة" [ref=f1e55]
          - generic [ref=f1e56]:
            - paragraph [ref=f1e57]: "قصة البيت: كتف نابولي ناعم ووسط مشدود وبنطلون بكسر واحد. سُميت على اسم أول عميل طلبها ثلاث مرات في موسم واحد."
            - generic [ref=f1e58]:
              - generic [ref=f1e59]:
                - term [ref=f1e60]: القماش
                - definition [ref=f1e61]: Vitale Barberis Canonico
              - generic [ref=f1e62]:
                - term [ref=f1e63]: التركيب
                - definition [ref=f1e64]: 100% Super 120s wool
              - generic [ref=f1e65]:
                - term [ref=f1e66]: الوزن
                - definition [ref=f1e67]: 260 g/m²
              - generic [ref=f1e68]:
                - term [ref=f1e69]: الموسم
                - definition [ref=f1e70]: All season
            - link "ما هو حقيقي في هذا المتجر →" [ref=f1e71] [cursor=pointer]:
              - /url: /%D8%A7%D9%84%D9%85%D8%B5%D8%AF%D8%B1
  - contentinfo [ref=f1e72]:
    - generic [ref=f1e73]:
      - generic [ref=f1e74]:
        - paragraph [ref=f1e75]: VH UOMO
        - generic [ref=f1e76]:
          - paragraph [ref=f1e77]: بيت الخياطة · القاهرة
          - paragraph [ref=f1e78]: 12 Abdel Khalek Tharwat, Downtown Cairoالأحد إلى الخميس، ١١:٠٠ – ٢٠:٠٠
          - link "wa.floatTitle ↗" [ref=f1e79] [cursor=pointer]:
            - /url: https://wa.me/201000000000?text=wa.floatGeneral
      - generic [ref=f1e80]:
        - generic [ref=f1e81]:
          - generic [ref=f1e82]: خدمة العملاء
          - list [ref=f1e83]:
            - listitem [ref=f1e84]:
              - link "تتبع طلبك" [ref=f1e85] [cursor=pointer]:
                - /url: /%D8%AD%D8%B3%D8%A7%D8%A8%D9%8A
            - listitem [ref=f1e86]:
              - link "الإرجاع" [ref=f1e87] [cursor=pointer]:
                - /url: /%D8%A7%D9%84%D8%A5%D8%B1%D8%AC%D8%A7%D8%B9
            - listitem [ref=f1e88]:
              - link "الأتيليه" [ref=f1e89] [cursor=pointer]:
                - /url: /%D8%A7%D9%84%D8%A3%D8%AA%D9%8A%D9%84%D9%8A%D9%87
            - listitem [ref=f1e90]:
              - link "المجموعات" [ref=f1e91] [cursor=pointer]:
                - /url: /%D8%A7%D9%84%D9%85%D8%AC%D9%85%D9%88%D8%B9%D8%A7%D8%AA
        - generic [ref=f1e92]:
          - generic [ref=f1e93]: VH بريفيه
          - paragraph [ref=f1e94]: العضوية بالدعوة. أولوية في كل مجموعة، وقياسات خاصة، وخصم يكبر مع خزانتك.
          - link "اطلب العضوية →" [ref=f1e95] [cursor=pointer]:
            - /url: /%D8%A8%D8%B1%D9%8A%D9%81%D9%8A%D9%87
        - generic [ref=f1e96]:
          - generic [ref=f1e97]: التواصل
          - paragraph [ref=f1e98]: care@vhuomo.example+20 2 2574 0000
        - generic [ref=f1e99]:
          - generic [ref=f1e100]: البيت
          - paragraph [ref=f1e101]: © 2026 VH Uomo. جميع الحقوق محفوظة.
  - complementary "واتساب المتجر" [ref=f1e102]:
    - link "تواصل مع المتجر على واتساب" [ref=f1e103] [cursor=pointer]:
      - /url: https://wa.me/201000000000?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%D8%8C%20%D8%B9%D9%86%D8%AF%D9%8A%20%D8%A7%D8%B3%D8%AA%D9%81%D8%B3%D8%A7%D8%B1%20%D8%B9%D9%86%20VH%20%D8%A3%D9%88%D9%85%D9%88.
  - alert [ref=f1e107]
```