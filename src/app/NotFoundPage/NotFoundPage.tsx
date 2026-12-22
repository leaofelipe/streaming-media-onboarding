import { Link } from 'react-router'
import styles from './NotFoundPage.module.css'

export function NotFoundPage() {
  return (
    <>
      <title>Página não encontrada - Streaming Media</title>
      <h1>Página não encontrada</h1>
      <p className={styles.notice}>
        Este endereço não existe no guia.{' '}
        <Link className={styles.link} to="/">
          Ir para o início
        </Link>
      </p>
    </>
  )
}
