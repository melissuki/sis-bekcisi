// Oyundaki semtlerin listesi. Yeni bir semt eklemek için:
// 1) OpenStreetMap'ten semtin .osm dosyasını indirip veri/ klasörüne koy,
// 2) buraya bir kayıt ekle, 3) `npm run harita -- <semt kimliği>` çalıştır.
// İşaret adları OSM'deki "name" etiketinin bir parçası olabilir (Türkçe karakter duyarsız).

export const SEMTLER = {
  balat: {
    ad: 'Balat-Fener',
    osm: 'veri/balat.osm',
    veri: 'semtler/balat.json',
    // Yükselti verisine bu ortamdan erişilemediği için bilinen yapıların yaklaşık
    // rakımlarıyla (metre) bir yamaç modeli kurulur. Kıyı her zaman ~2 m'dir.
    rakimlar: [
      ['Sveti Stefan Bulgar Kilisesi', 2],
      ['Aya Yorgi Patrikhane Kilisesi', 8],
      ['Ahrida Sinagogu', 9],
      ['Balat Surp Hireşdagabet', 5],
      ['İstanbul İmam Hatip Lisesi', 28],
      ['Özel Fener Rum Lisesi', 42],
      ['Fethiye Camii', 40],
      ['Yavuz Sultan Selim Câmi', 62],
      ['Tekfur Saray Hançerli Panagia', 50],
      ['Kariye Refik Halid Karay', 55],
      ['Mesih Mehmet Paşa Camii', 58],
    ],
    baslangic: 'Fener İskelesi',
    bitis: 'Balat İskelesi',
    // Üçüncü gecede Elif'in bıraktığı defter sayfaları; sonuncusu Demir Kilise'de Elif'in elinde.
    sayfalar: [
      { yer: ['Özel Fener Rum Lisesi'], kimlik: 'patrikhane' },
      { yer: ['Ahrida Sinagogu'], kimlik: 'lise' },
      { yer: ['Balat Surp Hireşdagabet', 'Surp Hireşdagabet'], kimlik: 'ahrida' },
    ],
  },
};
