import Image from 'next/image';
import { ProductsProps } from '../../types/proptypes';
import styles from './styles.module.css';
import TuAutoSeminiuevoLogo from '../../assets/Logo.svg'
import { formatPrice } from '../../helpers/priceFunction';
import config from '../../common/config'
import { productPath } from '@/services/products'

const ProductCard = ( { id, attributes }: ProductsProps ) => {
    const { name, year, images, mileage, price, mortage, lastAdded} = attributes;
    const getPriceWithoutMortage = (price: number) => {
      return formatPrice(Math.round((price - mortage) * 1.8 / Number(config.default_months)))
    }

    const handleProductClick = () => {
      window.open(productPath({ id, slug: attributes.slug }))
    }
    
  return (
    <div className={styles.card} onClick={handleProductClick}>
        <div className={styles.image}>
          {images.length > 0 ? (
            <Image src={`${images[0]}`} alt='TuAutoSeminuevo logo' width={200} height={180} className={styles.image}/>
          ) : (
            <div className='flex justify-center items-center w-full h-full'>
              <Image src={TuAutoSeminiuevoLogo} alt='TuAutoSeminuevo logo' fill={true}  objectPosition={'center'} />
            </div>
          )}
        </div>
        {lastAdded && lastAdded?.length > 0 && (
        <div className={lastAdded === "Vendido" ? styles.newProductTagBlue : styles.newProductTag}>
          {lastAdded}
        </div>
      )}
        <div className={styles.data}>
          <h3 className={styles.name}>{name}</h3>
          <div className={styles.info}>
            <span className={styles.text}>{year}</span>
            <div className={styles.separator}></div>
            <span className={styles.text}>CDMX</span>
            <div className={styles.separator}></div>
            <span className={styles.text}>{mileage} km</span>
          </div>
          <hr className={styles.hr} />
          <p className={styles.price}>Contado: {formatPrice(price)}</p>
          <p className={styles.total}><span className={styles.span}>O desde</span> {getPriceWithoutMortage(price)} <span className={styles.span}>/mes*</span></p>
        </div>
    </div>
  )
}

export default ProductCard