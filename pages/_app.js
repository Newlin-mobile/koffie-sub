import '../styles/globals.css';
import Head from 'next/head';

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <script
          src="https://fluister.dev/widget.js"
          data-project="1d7c6a3815f7e7cda48312ed04be47b2618622a132f21d4c"
          data-color="#6B4423"
          defer
        />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
