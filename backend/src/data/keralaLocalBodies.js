// Minimal hierarchical data for Kerala districts -> Local Bodies (Panchayat/Municipality/Corporation)
// NOTE: This is a seed/stub dataset intended for UI functionality.
// Replace counts/centers with official data as needed.

export const keralaLocalBodies = {
  Thiruvananthapuram: [
    { code: 'TVM-CORP', name: 'Thiruvananthapuram Corporation', type: 'Corporation', center: { lat: 8.5241, lng: 76.9366 }, wardCount: 100 },
    { code: 'NEMOM-PAN', name: 'Nemom Panchayat', type: 'Panchayat', center: { lat: 8.4700, lng: 76.9800 }, wardCount: 23 },
    { code: 'VARKALA-MUN', name: 'Varkala Municipality', type: 'Municipality', center: { lat: 8.7340, lng: 76.7160 }, wardCount: 33 }
  ],
  Kollam: [
    { code: 'KOLLAM-CORP', name: 'Kollam Corporation', type: 'Corporation', center: { lat: 8.8932, lng: 76.6141 }, wardCount: 55 },
    { code: 'PARAVUR-MUN', name: 'Paravur Municipality', type: 'Municipality', center: { lat: 8.7831, lng: 76.6717 }, wardCount: 35 },
    { code: 'CHATHAN-PAN', name: 'Chathannoor Panchayat', type: 'Panchayat', center: { lat: 8.8320, lng: 76.6990 }, wardCount: 20 }
  ],
  Pathanamthitta: [
    { code: 'PTA-MUN', name: 'Pathanamthitta Municipality', type: 'Municipality', center: { lat: 9.2648, lng: 76.7870 }, wardCount: 35 },
    { code: 'ADOOR-MUN', name: 'Adoor Municipality', type: 'Municipality', center: { lat: 9.1593, lng: 76.7319 }, wardCount: 42 },
    { code: 'PANDALAM-MUN', name: 'Pandalam Municipality', type: 'Municipality', center: { lat: 9.2194, lng: 76.6846 }, wardCount: 33 },
    { code: 'RANNI-PAN', name: 'Ranni Panchayat', type: 'Panchayat', center: { lat: 9.3835, lng: 76.8002 }, wardCount: 21 }
  ],
  Alappuzha: [
    { code: 'ALP-MUN', name: 'Alappuzha Municipality', type: 'Municipality', center: { lat: 9.4981, lng: 76.3388 }, wardCount: 50 },
    { code: 'CHERTHALA-MUN', name: 'Cherthala Municipality', type: 'Municipality', center: { lat: 9.6866, lng: 76.3355 }, wardCount: 52 }
  ],
  Kottayam: [
    { code: 'KTM-MUN', name: 'Kottayam Municipality', type: 'Municipality', center: { lat: 9.5916, lng: 76.5222 }, wardCount: 52 },
    { code: 'CHANGANASSERY-MUN', name: 'Changanassery Municipality', type: 'Municipality', center: { lat: 9.4433, lng: 76.5363 }, wardCount: 52 }
  ],
  Idukki: [
    { code: 'MUNNAR-PAN', name: 'Munnar Panchayat', type: 'Panchayat', center: { lat: 10.0889, lng: 77.0595 }, wardCount: 21 },
    { code: 'ADIMALY-PAN', name: 'Adimaly Panchayat', type: 'Panchayat', center: { lat: 10.0042, lng: 76.9558 }, wardCount: 23 }
  ],
  Ernakulam: [
    { code: 'KOCHI-CORP', name: 'Kochi Corporation', type: 'Corporation', center: { lat: 9.9312, lng: 76.2673 }, wardCount: 74 },
    { code: 'ALUVA-MUN', name: 'Aluva Municipality', type: 'Municipality', center: { lat: 10.1076, lng: 76.3516 }, wardCount: 39 }
  ],
  Thrissur: [
    { code: 'TCR-CORP', name: 'Thrissur Corporation', type: 'Corporation', center: { lat: 10.5276, lng: 76.2144 }, wardCount: 55 },
    { code: 'CHALAKUDY-MUN', name: 'Chalakudy Municipality', type: 'Municipality', center: { lat: 10.3000, lng: 76.3300 }, wardCount: 44 }
  ],
  Palakkad: [
    { code: 'PKD-MUN', name: 'Palakkad Municipality', type: 'Municipality', center: { lat: 10.7867, lng: 76.6548 }, wardCount: 52 },
    { code: 'OTTAPALAM-MUN', name: 'Ottapalam Municipality', type: 'Municipality', center: { lat: 10.7702, lng: 76.3783 }, wardCount: 31 }
  ],
  Malappuram: [
    { code: 'MLP-MUN', name: 'Malappuram Municipality', type: 'Municipality', center: { lat: 11.073, lng: 76.074 }, wardCount: 44 },
    { code: 'PONNANI-MUN', name: 'Ponnani Municipality', type: 'Municipality', center: { lat: 10.7672, lng: 75.9253 }, wardCount: 50 }
  ],
  Kozhikode: [
    { code: 'CLT-CORP', name: 'Kozhikode Corporation', type: 'Corporation', center: { lat: 11.2588, lng: 75.7804 }, wardCount: 75 },
    { code: 'VADAKARA-MUN', name: 'Vadakara Municipality', type: 'Municipality', center: { lat: 11.6083, lng: 75.5917 }, wardCount: 44 }
  ],
  Wayanad: [
    { code: 'KALPETTA-MUN', name: 'Kalpetta Municipality', type: 'Municipality', center: { lat: 11.6081, lng: 76.0834 }, wardCount: 33 },
    { code: 'SULTHAN-PAN', name: 'Sulthan Bathery Panchayat', type: 'Panchayat', center: { lat: 11.6643, lng: 76.2560 }, wardCount: 28 }
  ],
  Kannur: [
    { code: 'KNR-CORP', name: 'Kannur Corporation', type: 'Corporation', center: { lat: 11.8745, lng: 75.3704 }, wardCount: 55 },
    { code: 'THALASSERY-MUN', name: 'Thalassery Municipality', type: 'Municipality', center: { lat: 11.7480, lng: 75.4929 }, wardCount: 44 }
  ],
  Kasaragod: [
    { code: 'KSD-MUN', name: 'Kasaragod Municipality', type: 'Municipality', center: { lat: 12.5000, lng: 74.9896 }, wardCount: 35 },
    { code: 'KUMBLA-PAN', name: 'Kumbla Panchayat', type: 'Panchayat', center: { lat: 12.5500, lng: 74.9830 }, wardCount: 24 }
  ]
};

export const getLocalBodiesByDistrict = (district) => keralaLocalBodies[district] || [];

export const findLocalBody = (district, nameOrCode) => {
  const list = keralaLocalBodies[district] || [];
  const q = String(nameOrCode || '').toLowerCase();
  return list.find(lb => lb.code.toLowerCase() === q || lb.name.toLowerCase() === q);
};
