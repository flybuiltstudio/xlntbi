import * as React from 'react'
import { Body, Container, Head, Html, Preview, Text } from '@react-email/components'

import { DataTable, Header, type Row } from './parts'
import type { TemplateEntry } from './registry'
import { container, h1, main, paragraph, small } from './theme'

interface Props {
  environment?: string
  ranAt?: string
  errorCount?: number
  warnCount?: number
  rows?: Row[]
  issues?: string[]
  fixed?: string[]
}

const Email = ({ environment, ranAt, errorCount, warnCount, rows, issues, fixed }: Props) => (
  <Html lang="hu" dir="ltr">
    <Head />
    <Preview>{`Katalógus audit: ${errorCount ?? 0} hiba, ${fixed?.length ?? 0} javítva (${environment ?? 'live'})`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Header subtitle="Belső értesítő – xlntbi.hu" />
        <Text style={h1}>Heti katalógus audit</Text>
        <Text style={paragraph}>
          {`A ${environment === 'sandbox' ? 'teszt' : 'éles'} környezet automatikus ellenőrzése ${
            errorCount ?? 0
          } hibát és ${warnCount ?? 0} figyelmeztetést hagyott nyitva, ${
            fixed?.length ?? 0
          } tételt pedig magától kijavított. Futás: ${ranAt ?? ''}`}
        </Text>
        {fixed && fixed.length > 0 ? (
          <>
            <Text style={paragraph}>Automatikusan javítva:</Text>
            {fixed.map((line) => (
              <Text key={line} style={small}>
                {`• ${line}`}
              </Text>
            ))}
          </>
        ) : null}
        {rows && rows.length > 0 ? <DataTable rows={rows} /> : null}
        {issues && issues.length > 0 ? (
          <>
            <Text style={paragraph}>Még nyitott, kézi döntést igényel:</Text>
            {issues.map((issue) => (
              <Text key={issue} style={small}>
                {`• ${issue}`}
              </Text>
            ))}
          </>
        ) : null}
        <Text style={small}>
          Részletek és egy kattintásos javítás: az admin felület Ellenőrzések → Katalógus
          ellenőrzés lapján.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    `Katalógus audit: ${data['errorCount'] ?? 0} hiba, ${(data['fixed'] ?? []).length} javítva (${data['environment'] ?? 'live'})`,
  displayName: 'Belső értesítő – katalógus audit',
  previewData: {
    environment: 'live',
    ranAt: '2026. 08. 30. 03:00',
    errorCount: 2,
    warnCount: 1,
    rows: [
      ['Környezet', 'live'],
      ['Licencverziók', '58'],
      ['Hibás licencverzió', '2'],
      ['Hibás termékfájl', '0'],
    ] as Row[],
    fixed: ['konyvvizsgalat (éles): „XLNT Könyvvizsgálat programcsomag” → „XLNT Könyvvizsgálat”'],
    issues: ['XLNT Devizabank – teljes csomag: Nincs ilyen lookup key a Stripe-ban.'],
  },
} satisfies TemplateEntry
