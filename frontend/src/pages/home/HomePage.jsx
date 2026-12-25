import studentReadingTabletDark from '../../assets/student-reading-tablet.jpg'
import studentReadingTabletLight from '../../assets/student-reading-tablet-light.jpg'
import { AboutKnovexaSection } from '../../components/home/AboutKnovexaSection'
import { EducationBackdropWrapper } from '../../components/home/EducationBackdropWrapper'
import { HeroKnowledgeUniverse } from '../../components/home/universe/HeroKnowledgeUniverse'
import { WhatsIncludedSection } from '../../components/home/WhatsIncludedSection'

export default function HomePage() {
  return (
    <div className="w-full">
      <HeroKnowledgeUniverse
        darkImageSrc={studentReadingTabletDark}
        lightImageSrc={studentReadingTabletLight}
      />
      <EducationBackdropWrapper>
        <WhatsIncludedSection />
        <AboutKnovexaSection />
      </EducationBackdropWrapper>
    </div>
  )
}
