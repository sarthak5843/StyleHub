import './SizeGuide.css';

const sizes = [
  { label: 'XS', chest: '32-34', waist: '24-26', hip: '34-36' },
  { label: 'S',  chest: '34-36', waist: '26-28', hip: '36-38' },
  { label: 'M',  chest: '36-38', waist: '28-30', hip: '38-40' },
  { label: 'L',  chest: '38-40', waist: '30-32', hip: '40-42' },
  { label: 'XL', chest: '40-42', waist: '32-34', hip: '42-44' },
  { label: 'XXL',chest: '42-44', waist: '34-36', hip: '44-46' },
];

const kidsSizes = [
  { label: '2Y',  height: '86-92', chest: '21', waist: '20' },
  { label: '4Y',  height: '98-104', chest: '22', waist: '21' },
  { label: '6Y',  height: '110-116', chest: '24', waist: '22' },
  { label: '8Y',  height: '122-128', chest: '26', waist: '23' },
  { label: '10Y', height: '134-140', chest: '28', waist: '24' },
];

const SizeGuide = () => (
  <div className="page-wrapper">
    <div className="info-page">
      <div className="info-page__header">
        <div className="container">
          <p className="section-tag">Fit Perfectly</p>
          <h1>Size Guide</h1>
          <p>Find your perfect fit with our detailed size charts</p>
        </div>
      </div>

      <div className="container">
        <div className="info-page__content">

          <div className="size-tip">
            <h3>📏 How to Measure</h3>
            <div className="size-tip__grid">
              <div><strong>Chest</strong><p>Measure around the fullest part of your chest, keeping the tape horizontal.</p></div>
              <div><strong>Waist</strong><p>Measure around your natural waistline, keeping the tape comfortably loose.</p></div>
              <div><strong>Hip</strong><p>Measure around the fullest part of your hips, about 8 inches below your waist.</p></div>
            </div>
          </div>

          <h2>Men's & Women's Size Chart (inches)</h2>
          <div className="size-table-wrap">
            <table className="size-table">
              <thead>
                <tr>
                  <th>Size</th><th>Chest</th><th>Waist</th><th>Hip</th>
                </tr>
              </thead>
              <tbody>
                {sizes.map(s => (
                  <tr key={s.label}>
                    <td><strong>{s.label}</strong></td>
                    <td>{s.chest}"</td>
                    <td>{s.waist}"</td>
                    <td>{s.hip}"</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>Kids Size Chart</h2>
          <div className="size-table-wrap">
            <table className="size-table">
              <thead>
                <tr>
                  <th>Size</th><th>Height (cm)</th><th>Chest (inches)</th><th>Waist (inches)</th>
                </tr>
              </thead>
              <tbody>
                {kidsSizes.map(s => (
                  <tr key={s.label}>
                    <td><strong>{s.label}</strong></td>
                    <td>{s.height}</td>
                    <td>{s.chest}"</td>
                    <td>{s.waist}"</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="size-note">
            <p>💡 <strong>Tip:</strong> If you're between sizes, we recommend sizing up for a more comfortable fit. All measurements are approximate and may vary slightly by style.</p>
          </div>

        </div>
      </div>
    </div>
  </div>
);

export default SizeGuide;
