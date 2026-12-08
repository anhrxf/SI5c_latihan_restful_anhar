import { useEffect, useState } from 'react';

function JudulHalaman({ judul, jumlah }) {
  return (
    <div className="judul-halaman">
      <h1>{judul} ({jumlah})</h1>
    </div>
  );
}

async function ambilDaftar(path, signal) {
  const response = await fetch(path, { signal });
  if (!response.ok) {
    throw new Error(`Gagal memuat ${path} (HTTP ${response.status}).`);
  }

  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error(`Format data dari ${path} tidak sesuai.`);
  }
  return data;
}

function TabelProdi({ data }) {
  if (data.length === 0) {
    return <p className="kosong">Belum ada data program studi.</p>;
  }

  return (
    <div className="tabel-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">No.</th>
            <th scope="col">Kode</th>
            <th scope="col">Nama</th>
            <th scope="col">Fakultas</th>
          </tr>
        </thead>
        <tbody>
          {data.map((prodi, index) => (
            <tr key={prodi._id}>
              <td className="mono">{index + 1}</td>
              <td><span className="badge">{prodi.kode}</span></td>
              <td><b>{prodi.nama}</b></td>
              <td>{prodi.fakultasId?.nama ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TabelFakultas({ data }) {
  if (data.length === 0) {
    return <p className="kosong">Belum ada data fakultas.</p>;
  }

  return (
    <div className="tabel-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">No.</th>
            <th scope="col">Nama fakultas</th>
          </tr>
        </thead>
        <tbody>
          {data.map((fakultas, index) => (
            <tr key={fakultas._id}>
              <td className="mono">{index + 1}</td>
              <td><b>{fakultas.nama}</b></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [prodi, setProdi] = useState([]);
  const [fakultas, setFakultas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      ambilDaftar('/api/prodi', controller.signal),
      ambilDaftar('/api/fakultas', controller.signal),
    ])
      .then(([daftarProdi, daftarFakultas]) => {
        if (!controller.signal.aborted) {
          setProdi(daftarProdi);
          setFakultas(daftarFakultas);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setError(err.message || 'Terjadi kesalahan saat memuat data.');
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [refreshKey]);

  const retryLoad = () => {
    setLoading(true);
    setError(null);
    setRefreshKey((key) => key + 1);
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="/" aria-label="Sistem Akademik, beranda">Sistem Akademik</a>
          <nav className="menu" aria-label="Navigasi utama">
            <a className="active" href="/" aria-current="page">Program Studi</a>
          </nav>
        </div>
      </header>

      <main className="konten">
        <JudulHalaman judul="Program Studi" jumlah={loading ? '…' : prodi.length} />
        <p className="redup">Daftar program studi yang tersedia.</p>

        {loading && <p className="kosong" role="status">Memuat data akademik…</p>}
        {error && (
          <div className="error" role="alert">
            <p>{error}</p>
            <button className="btn tipis" type="button" onClick={retryLoad}>Coba lagi</button>
          </div>
        )}
        {!loading && !error && (
          <>
            <section className="kartu" aria-labelledby="judul-prodi">
              <h2 id="judul-prodi">Daftar Program Studi</h2>
              <TabelProdi data={prodi} />
            </section>

            <section className="kartu" aria-labelledby="judul-fakultas" style={{ marginTop: 20 }}>
              <h2 id="judul-fakultas">Daftar Fakultas</h2>
              <TabelFakultas data={fakultas} />
            </section>
          </>
        )}
      </main>
    </>
  );
}
