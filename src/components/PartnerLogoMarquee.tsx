import React from 'react';

interface MarqueeLogo {
  src: string;
  alt: string;
}

const PARTNER_MARQUEE_ROWS: MarqueeLogo[][] = [
  // ROW 1 (48s, delay -0s)
  [
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87eb1bb35418223e2956ad_Bitget.avif',
      alt: 'Bitget',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e8f67abd46ca13a620e8_67aa5024066e082eac19d26b_67aa445d07fbc4c4e3201b41_Galaxy.svg',
      alt: 'Galaxy',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ec06c7c915b2ad72a424_67aa529780ac7c9bd058bba8_Bloomberg.svg',
      alt: 'Bloomberg',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e889341fcfa9556738f2_67aa5023b4e40d201ea2d8da_67aa48a474fbeb56804a1283_CNBC.svg',
      alt: 'CNBC',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e8eee96a5d9287630273_67aa50271ff2cfcf8b2a555c_67aa446201731f182502226f_Bybit.svg',
      alt: 'Bybit',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87eba433c007495d97aa40_67aa5a0b2be9a54a9cdf657d_Arbitrum.svg',
      alt: 'Arbitrum',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ec1133c007495d97d404_67aa5025f96ec6fbef94845f_67aa48a674fbeb56804a138c_Tron.svg',
      alt: 'TRON',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e94d341fcfa955679485_67aa50223654dc168aa1cfb9_67aa48a45c4fecf5f90b3ec6_Circle.svg',
      alt: 'Circle',
    },
  ],
  // ROW 2 (55s, delay -7s)
  [
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e91bd4f9157c1bec0e1c_67aa53bad6ca01e35bc4d25c_ethereum-20foundation.svg',
      alt: 'Ethereum Foundation',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87eaf6e96a5d9287644cab_67aa53a49b6179cae6d4c92b_Gemini.svg',
      alt: 'Gemini',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ea8fa4c880552264b285_67aa502174fbeb56805225de_67aa445c0c744109b22ed880_AWS.svg',
      alt: 'Amazon Web Services',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e94d341fcfa95567947d_67aa538e1828d0bec0c96b74_JP-20Morgan.svg',
      alt: 'JP Morgan',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e9307abd46ca13a640cb_67aa50216647a5e5748a513e_67aa445d7356f39ecf6e22c3_OKX.svg',
      alt: 'OKX',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ec19f951cb4995625bb0_67aa50228ac6bffe5dab17de_67aa445c6702d33dff531a60_Binance.svg',
      alt: 'Binance',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ea26c9ac804cba5aa529_67aa502924834e6707a7c878_67aa48a77825d8393fba1f54_Sequoia.svg',
      alt: 'Sequoia',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87eada6c179ae30fd7475e_67aa54707637a3630ae96136_Ledger.svg',
      alt: 'Ledger',
    },
  ],
  // ROW 3 (48s, delay -14s)
  [
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87eb1bb35418223e2956c4_67aa551358db9538fcc2ce42_Aaev.svg',
      alt: 'Aave',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6abc94731bafd3976b1f6b4f_MEXC.svg',
      alt: 'MEXC',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ec277abd46ca13a7dfa5_67aa55222951dfc413f4fe79_Amber.svg',
      alt: 'Amber',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e8a8a68ca3d3d243d893_DWF-Labs.avif',
      alt: 'DWF Labs',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ea4d47067c0b80a30ecc_67aa536ad6ca01e35bc49b3d_Andreessen_Horowitz.svg',
      alt: 'Andreessen Horowitz',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e8eee96a5d928763025a_67aa5a90139d10c49cc8ef3f_Avalabs.svg',
      alt: 'Ava Labs',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ec06c7c915b2ad72a427_67aa5cc7ed29561c6d76dccc_Bitgo.svg',
      alt: 'BitGo',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e94e5e4a25cebcb6d769_67aa54c5f56cb23b06177e40_Bitmain.svg',
      alt: 'Bitmain',
    },
  ],
  // ROW 4 (55s, delay -21s)
  [
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87eb61b35418223e2973b4_67aa5abdc1acabca871485fc_Bitmex.svg',
      alt: 'BitMEX',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e9f4d6cba1489d1906b7_67aa502296a9c2947d4d5249_67aa445c3207ac3b1e8c24f2_BlackRock.svg',
      alt: 'BlackRock',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e91f59ab090b5b632e02_67aa50273f683a257a19abfa_67aa48a4995b2d4a35ce74ed_Chainlink.svg',
      alt: 'Chainlink',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ec06c7c915b2ad72a436_67aa5022b53442d245611a82_67aa48a302740c42abe96254_CMEGroup.svg',
      alt: 'CME Group',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e8d0b35418223e285d83_67aa5021066e082eac19cd58_67aa445c2951dfc413e39327_Coinbase.svg',
      alt: 'Coinbase',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ea021248ed240f464c7d_67aa59fb02740c42abfa16bd_DBS.svg',
      alt: 'DBS',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e870ef69ca226f6799a6_67aa50276702d33dff5e28c3_67aa445c02740c2abe53161_Dragonfly.svg',
      alt: 'Dragonfly',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ea1047067c0b80a2fcb3_67aa56be7ee3b4ef04b5ee73_Dydx.svg',
      alt: 'dYdX',
    },
  ],
  // ROW 5 (48s, delay -28s)
  [
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ebffc4c318fb51df424b_67aa5a3371c68524fac24e24_EigenLayer.svg',
      alt: 'EigenLayer',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ea664692a44733793b20_67aa502c02740c42abf0cc0f_67aa445d72f08720283b398c_EY.svg',
      alt: 'EY',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e9417abd46ca13a6497d_67aa56e52dd5b206a631c68d_Fireblocks.svg',
      alt: 'Fireblocks',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e8bac7c915b2ad708104_67aa50267b2c5e10741717bd_67aa445d7e6d0dd939e1f36a_FranklinTempleton.svg',
      alt: 'Franklin Templeton',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ebcf5e4a25cebcb7e329_67aa5022488c26c0df1246c9_67aa445da329632e135d965d_GoldmanSachs.svg',
      alt: 'Goldman Sachs',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ea44c6aead9bf7316722_67aa50216647a5e5748a5141_67aa445d3e44c4d854588970_Google.svg',
      alt: 'Google',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ec42f56a052d92be7d1d_67aa502b6ad57fb76e78d70e_67aa445d7aed87c439add11a_Grayscale.svg',
      alt: 'Grayscale',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ec3c6090e4aec2f34dfa_67aa502a7825d8393fc1729b_67aa48a5b4e40d201e9b3076_Lightspeed.svg',
      alt: 'Lightspeed',
    },
  ],
  // ROW 6 (55s, delay -35s)
  [
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87eb906c179ae30fd7bf83_67aa56d0c0910f1904a66c75_Maker.svg',
      alt: 'Maker',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ec277abd46ca13a7df88_67aa502c74fbeb5680522ff7_67aa445d8ac6bffe5da02bcc_McKinsey.svg',
      alt: 'McKinsey & Company',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ebce5e4a25cebcb7e2f0_67aa5cdf17b5fe3c0cd6efdd_McLaren.svg',
      alt: 'McLaren',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87eabbc6aead9bf731ad8d_67aa543c982189c6a60df7ef_Metamask.svg',
      alt: 'MetaMask',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ea4e47067c0b80a30ef6_67aa5021779db3bea899ce68_67aa445d422b97cb7f2c88c4_Microsoft.svg',
      alt: 'Microsoft',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87eafd7abd46ca13a74069_67aa50224ca54fa08412d9c6_67aa48a54ae0bbbd13be982c_OpenAI.svg',
      alt: 'OpenAI',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e9e1eec0534b440b8857_67aa5aa30e2601bd620ac860_OpenSea.svg',
      alt: 'OpenSea',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e9b76c179ae30fd6812d_67aa50268fe4efee6860fb62_67aa445f6ab88352298f000e_Pantera.svg',
      alt: 'Pantera',
    },
  ],
  // ROW 7 (48s, delay -42s)
  [
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e8a3f4766e2cedf7a548_67aa5024cb3c46b1216c26d7_67aa48a5779db3bea892bdb0_Paradigm.svg',
      alt: 'Paradigm',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ebba7abd46ca13a7a4ac_67aa50250722864ed07b7efe_67aa445e7356f39ecf6e2331_PayPal.svg',
      alt: 'PayPal',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87eaeac7c915b2ad71dbdc_67aa56aba7b1228ea15f2385_Phantom.svg',
      alt: 'Phantom',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e9095a2e3d1fe3663331_67aa50273f683a257a19abf2_67aa48a6ee7791faa7d0ba01_Polkadot.svg',
      alt: 'Polkadot',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ebc24b85b44dfcb13623_67aa502b9b6179cae6d14a1b_67aa445e2babb81c8c9e85b4_Polychain_Capital.svg',
      alt: 'Polychain Capital',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ea94341fcfa955684f47_67aa50236ad57fb76e78cfe7_67aa445e72f08720283b4375_Polygon.svg',
      alt: 'Polygon',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e8e77abd46ca13a61a03_67aa53ce74fbeb56805630de_RedBull.svg',
      alt: 'Red Bull',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e9fca4c88055226463f7_67aa5026a7aca49ff1f54157_67aa445feb22f210aadbf495_Ripple.svg',
      alt: 'Ripple',
    },
  ],
  // ROW 8 (55s, delay -49s)
  [
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ebe8cf43971b3315763d_67aa502297cbfb84d8302f6a_67aa48a6fc3be7a61f69f98d_Solana.svg',
      alt: 'Solana',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e8dcf7843fa7412ecf4a_67aa53e1628fca44054953f4_Stability.svg',
      alt: 'Stability AI',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ea94341fcfa955684f50_67aa5a6a40efd201d4131c78_StandardChartered.svg',
      alt: 'Standard Chartered',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e8d1b35418223e285d98_67aa502b9bef44be2212910d_67aa445e8ac6bffe5da02dff_Sui.svg',
      alt: 'Sui',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ea55a0d1df0a64e9e2d5_67aa57056ad57fb76e801503_Synthetix.svg',
      alt: 'Synthetix',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e8a3f4766e2cedf7a545_67aa5426a329632e136c75c4_Telegram.svg',
      alt: 'Telegram',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87eb2be96a5d9287647079_67aa50283207ac3b1e97b305_67aa48a6bdda7198185400b8_Temasek.svg',
      alt: 'Temasek',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e8a3f4766e2cedf7a54b_67aa5027066e082eac19d445_67aa48a64ca54fa0840b9850_Tencent.svg',
      alt: 'Tencent',
    },
  ],
  // ROW 9 (48s, delay -56s)
  [
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87eaeac7c915b2ad71dbf8_67aa50250722864ed07b7f31_67aa48a661467b9a26cf4cde_Tether.svg',
      alt: 'Tether',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87e9307abd46ca13a640f3_67aa5a1c0722864ed084e332_Uniswap.svg',
      alt: 'Uniswap',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87ebb52e99c7f19b266400_67aa5612833ceef9f4c3c937_Wintermute.svg',
      alt: 'Wintermute',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a87eb1bb35418223e2956c7_67aa562702740c42abf6aaa9_WorldCoin.svg',
      alt: 'Worldcoin',
    },
  ],
];

const COPIES = [0, 1, 2, 3];
const EVENT_HALVES = [0, 1];

export function PartnerLogoMarquee({
  className = '',
  variant = 'default',
}: {
  className?: string;
  variant?: 'default' | 'event';
}) {
  if (variant === 'event') {
    return (
      <section
        aria-label="Attended by industry leaders"
        className={`section_partner-logos is-light${className ? ` ${className}` : ''}`}
      >
        <div className="padding-section-medium padding-section-bottom-half">
          <div className="padding-global mb-10">
            <div className="container-large">
              <h2 className="heading-style-h3">Attended by industry leaders</h2>
            </div>
          </div>

          <div className="logos-style-1_list is-invert">
            {PARTNER_MARQUEE_ROWS.map((row, rowIdx) => {
              const isAlt = rowIdx % 2 === 1;
              const baseLogos = row.length === 4 ? [...row, ...row] : row;
              const durationSec = isAlt ? 46 : 42;
              const delaySec = -(rowIdx * 5);

              return (
                <div
                  key={`event-partner-track-${rowIdx + 1}`}
                  data-partners-track={rowIdx + 1}
                  className={`logos-style-1_track-wrap${isAlt ? ' is-alt' : ''}`}
                >
                  <div
                    className="logos-style-1_track"
                    style={{
                      animationDuration: `${durationSec}s`,
                      animationDelay: `${delaySec}s`,
                    }}
                  >
                    {EVENT_HALVES.map((halfIdx) =>
                      baseLogos.map((logo, logoIdx) => (
                        <img
                          key={`ev-r${rowIdx}-h${halfIdx}-l${logoIdx}-${logo.alt}`}
                          src={logo.src}
                          alt={halfIdx === 0 && logoIdx < row.length ? logo.alt : ''}
                          aria-hidden={halfIdx > 0 || logoIdx >= row.length ? true : undefined}
                          width={80}
                          height={30}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="logos-style-1_logo"
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Attended by industry leaders"
      className={`w-full bg-[var(--canvas)] text-[var(--ink)] ${
        className || 'py-[48px] lg:py-[72px] border-t border-[var(--hairline)]'
      }`}
    >
      <div className="site-container mb-10">
        <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
          Attended by industry leaders
        </h2>
      </div>

      <div className="flex flex-col gap-7 w-full">
        {PARTNER_MARQUEE_ROWS.map((row, rowIdx) => {
          const isOdd = rowIdx % 2 === 0;
          const durDesktop = isOdd ? 48 : 55;
          const durMobile = isOdd ? 79.68 : 91.3;
          const delaySec = -(rowIdx * 7);

          return (
            <div key={`partner-row-${rowIdx + 1}`} className="partner-marquee-row">
              <div
                className="partner-marquee-track"
                style={
                  {
                    '--marquee-dur': `${durDesktop}s`,
                    '--marquee-dur-mobile': `${durMobile}s`,
                    animationDelay: `${delaySec}s`,
                  } as React.CSSProperties
                }
              >
                {COPIES.map((copyIdx) =>
                  row.map((logo, logoIdx) => (
                    <img
                      key={`r${rowIdx}-c${copyIdx}-l${logoIdx}-${logo.alt}`}
                      src={logo.src}
                      alt={copyIdx === 0 ? logo.alt : ''}
                      aria-hidden={copyIdx > 0 ? true : undefined}
                      width={80}
                      height={30}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="partner-marquee-logo"
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
